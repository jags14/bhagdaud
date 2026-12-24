const crypto = require('crypto');
const pool = require('../../config/db');
const googleProvider = require('./providers/google.provider');
const userRepository = require('../user/user.repository');
const oauthRepository = require('./oauth.repository');
const AppError = require('../../shared/errors/AppError');
const { issueSession } = require('../user/user.service');

const startGoogleAuth = async (session) => {

    //1. Generate cryptographically random state
    const state = crypto.randomBytes(32).toString('base64url');

    //2. Generate OIDC once 
    const nonce = crypto.randomBytes(32).toString('base64url');

    //3. generate PKCE verifier and challenge
    const { codeVerifier, codeChallenge} = await googleProvider.generatePkce();

    // 4. Store temporary OAuth data in server-side session
    session.googleOAuth = {
        state,
        nonce,
        codeVerifier,
        createdAt: Date.now()
    };

    // 5. Generate Google authorization URL
    const authorizationUrl = googleProvider.generateAuthorizationUrl({
        state,
        nonce,
        codeChallenge
    });

    return authorizationUrl;
};

const validateGoogleOAuthState = (session, recievedState) => {
    const oauthSession = session.googleOAuth;

    if(!oauthSession){
        throw new Error('Google OAuth session not found');
    }

    if(!recievedState || recievedState !== oauthSession.state){
        throw new Error('Invalid OAuth state');
    }

    const SESSION_MAX_AGE = 10*60*1000;

    if(Date.now() - oauthSession.expiresAt > SESSION_MAX_AGE){
        throw new Error('Google OAuth session expired');
    }

    return oauthSession;
}

const exchangeGoogleCode = async ({code, codeVerifier}) => {
    const tokens = await googleProvider.exchangeAuthorizationCode({code, codeVerifier});
    return tokens;
}

const verifyGoogleIdToken = async ( { idToken, expectedNonce}) => {
    if(!idToken){
        throw new Error('Google ID token missing');
    }

    // claim verification
    const payload = await googleProvider.verifyIdToken(idToken);

    // OIDC nonce validation
    if(!payload || payload.nonce !== expectedNonce){
        throw new Error('Invalid Google ID token nonce');
    }

    if(payload.email_verified !== true){
        throw new Error('Google email is not verified');
    }

    if(!payload.sub){
        throw new Error('Google user identifier missing');
    }

    return {
        providerUserId: payload.sub,
        email: payload.email,
        name: payload.name,
        picture: payload.picture
    };
}

// users table require a unique username, google authentication doesn't gaurantee that google display name is unique
const generateGoogleUsername = () => {
    return `google_${crypto.randomBytes(8).toString('hex')}`;
}

const resolveGoogleUser = async (googleProfile) => {

    // 1. check whether this identity exists in user_identities table
    
    const existingIdentity = await oauthRepository.findIdentity('google', googleProfile.providerUserId);
    if(existingIdentity){
        return {
            user: existingIdentity,
            isNewUser: false
        }
    }

    // 2. start a transaction for new identity registration
    
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        // recheck identity inside transaction(another request might have registered it meanwhile)
        const identity = await oauthRepository.findIdentity(
            'google',
            googleProfile.providerUserId,
            client
        );
        if(identity){
            await client.query('COMMIT');
            return {
                user: identity,
                isNewUser: false
            };
        }

        // 3. check if the email already belongs to an existing bd user
        
        const existingUser = await userRepository.findUserByEmail(googleProfile.email, client);
        if(existingUser){
            const error = new Error('ACCOUNT_LINKING REQUIRED');
            error.code = 'ACCOUNT_LINKING_REQUIRED';
            throw error
        }

        // 4. Create Bhagdaud user
        const username = generateGoogleUsername();
        const newUser = await userRepository.createUser(
            username,
            googleProfile.email,
            null,
            client
        );

        // 5. Associate Google identity with Bhagdaud user
        await oauthRepository.createIdentity(
            newUser.id,
            'google',
            googleProfile.providerUserId,
            googleProfile.email,
            client
        );

        // 6. Commit transaction
        await client.query('COMMIT');

        return {
            user: newUser,
            isNewUser: true
        };
    } catch(error){
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
};

const generateAuthCode = async (userId) => {
    const code = crypto.randomBytes(32).toString('base64url');
    const codeHash = crypto.createHash('sha256').update(code).digest('hex');
    const expiresAt = new Date( Date.now() + 5*60*1000);
    await oauthRepository.createAuthCode(userId, codeHash, expiresAt);

    return code;
}

const exchangeAuthCode = async (code) => {
    const codeHash = crypto.createHash('sha256').update(code).digest('hex');

    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const getAuthCodeForUpdate = await oauthRepository.findAuthCodeForUpdate(codeHash, client);
        console.log('AuthCode Object: ', getAuthCodeForUpdate);
        // getAuthCodeForUpdates object has user_id, expires_at and consumed_at
        // Validate the auth code
        if(!getAuthCodeForUpdate || getAuthCodeForUpdate.consumed_at || new Date(getAuthCodeForUpdate.expires_at).getTime() <= Date.now()){
            const error = new Error('Missing or Invalid code');
            error.code = 'MISSING_OR_INVALID_CODE';
            throw error;
        }

        const consumed = await oauthRepository.consumeAuthCode(codeHash, client);
        if(!consumed){
            const error = new Error('Missing or Invalid code');
            error.code = 'MISSING_OR_INVALID_CODE';
            throw error;
        }

        // Retreive bhagdaud user
        const userId = consumed.user_id;
        const user = await userRepository.findUserById(userId, client);

        if(!user){
            throw new Error('User not found');
        }
        // issue bhagdaud session
        const session = await issueSession(user, client);

        await client.query('COMMIT');

        return session;

    } catch(error){
        await client.query('ROLLBACK');
        throw error
    } finally{
        client.release();
    }
}

module.exports = {
    startGoogleAuth,
    validateGoogleOAuthState,
    exchangeGoogleCode,
    verifyGoogleIdToken,
    resolveGoogleUser,
    generateAuthCode,
    exchangeAuthCode
};

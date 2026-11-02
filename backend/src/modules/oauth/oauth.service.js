const crypto = require('crypto');
const googleProvider = require('./providers/google.provider');
const AppError = require('../../shared/errors/AppError');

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

module.exports = {
    startGoogleAuth,
    validateGoogleOAuthState,
    exchangeGoogleCode,
    verifyGoogleIdToken
};

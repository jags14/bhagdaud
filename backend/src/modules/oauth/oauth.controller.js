const { resolveContent } = require('nodemailer/lib/shared');
const oauthService = require('./oauth.service');
const issueSession = require('../user/user.service');

const googleLogin = async (req, res) => {
    const authorizationUrl = await oauthService.startGoogleAuth(req.session);

    // session persistence
    await new Promise((resolve, reject) => {
        req.session.save((err) => {
            if(err) return reject(err);
            resolve();
        });
    });

    return res.redirect(302, authorizationUrl);
};

const googleCallback = async (req, res) => {
    const oauthSession = oauthService.validateGoogleOAuthState(req.session, req.query.state);

    console.log('OAuth state is validated');

    // Handling authorization error
    if(req.query.error){
        return res.status(400).send(`Google authorization failed: ${req.query.error}`);
    }

    // Validate the authorization code
    const code = req.query.code;
    if(!code || typeof code !== 'string'){
        return res.status(400).send('Authorization code missing');
    }

    // Exchange authorization code for tokens
    const tokens = await oauthService.exchangeGoogleCode({code, codeVerifier: oauthSession.codeVerifier});

    console.log(`Google token exchange successful`);
    console.log({
        hasAccessToken: !!tokens.access_token,
        hasIdToken: !!tokens.id_token,
        expiresIn: tokens.expiry_date
    });

    const googleProfile = await oauthService.verifyGoogleIdToken({
        idToken: tokens.id_token,
        expectedNonce: oauthSession.nonce
    });

    console.log('Google ID token verified');

    console.log({
        hasProviderUserId: !!googleProfile.providerUserId,
        hasEmail: !!googleProfile.email,
        hasName: !!googleProfile.name
    });

    // Todo - Extract sub, email, email_verified, and profile information
    // Find the corresponding identity in user_identities
    // if it exists, retrieve the associated bhagdaud user
    // otherwise, create a new BG user & Google Identity
    // Issue BD access JWT & refresh tokens using existing authentication service
    
    const {user, isNewUser} = await oauthService.resolveGoogleUser(googleProfile);

    console.log('Bhagdaud user resolved', {
        userId: user.id,
        user: user,
        isNewUser
    });

    // generate one time auth code
    const authCode = await oauthService.generateAuthCode(user.id);
    console.log('code: ', authCode);
    console.log(`redirecting the browser`);
    // redirect browser to React
    return res.redirect(`${process.env.FRONTEND_URL}/auth/callback?code=${encodeURIComponent(authCode)}`);

    // issue bhagdaud's own session
    // const session = await issueSession.issueSession(user);
    // console.log('Bhagdaud session created');
    // console.log('session:', session);
    
    // return res.status(200).send('Google identity verified successfully');
}

const exchangeCode = async (req, res) => {
    // browser will make an http post request to send code(in the req.body) back to backend for code exchange
    // backend will verify and exchange the code, and issue a new session (tokens)
    const { code } = req.body;
    
    if(!code || typeof code !== 'string'){
        return res.status(400).json({
            success: false,
            message: "Authorization code is required"
        });
    }

    const session = await oauthService.exchangeAuthCode(code);

    return res
        .status(200)
        .set('Cache-Control', 'no-store')
        .set('Prisma', 'no-cache')
        .json({
            success: true,
            data: session
        });
}

module.exports = {
    googleLogin,
    googleCallback,
    exchangeCode
};
const { resolveContent } = require('nodemailer/lib/shared');
const oauthService = require('./oauth.service');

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

    return res.status(200).send('Google identity verified successfully');
}

module.exports = {
    googleLogin,
    googleCallback
};
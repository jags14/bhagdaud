const {OAuth2Client} = require('google-auth-library');
const { options } = require('../oauth.routes');
require('dotenv');

const oauth2Client = new OAuth2Client({
    client_id: process.env.GOOGLE_CLIENT_ID,
    client_secret: process.env.GOOGLE_CLIENT_SECRET,
    redirectUri: process.env.GOOGLE_CALLBACK_URL
});

const generatePkce = async () => {
    return await oauth2Client.generateCodeVerifierAsync();
}

const generateAuthorizationUrl = async ({state, nonce, codeChallenge}) => {
    return oauth2Client.generateAuthUrl({
        response_type: 'code',
        scope: [
            'openid',
            'email',
            'profile'
        ],
        state,
        nonce,

        code_challenge: codeChallenge,
        code_challenge_method: 'S256'
    });
};

const exchangeAuthorizationCode = async ({code, codeVerifier}) => {
    const { tokens } = await oauth2Client.getToken({
        code,
        codeVerifier
    });
    return tokens;
}

const verifyIdToken = async (idToken) => {
    const ticket = await oauth2Client.verifyIdToken({
        idToken,
        audience: process.env.GOOGLE_CLIENT_ID
    });

    return ticket.getPayload();
}

module.exports = {
    oauth2Client,
    generatePkce,
    generateAuthorizationUrl,
    exchangeAuthorizationCode,
    verifyIdToken
};
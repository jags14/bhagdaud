const oauthRepository = require('./oauth.repository');
const client = require('../../config/db');
const userService = require('../user/user.service');
const jwt = require('jsonwebtoken');

const findOrCreateUser = async (provider, providerUserId) => {
    const existingIdentity = await oauthRepository.findIdentity(provider, providerUserId, client);
    if(existingIdentity){
        // Identity exists
        // authenticate its associated bhagdaud user
        const userId = existingIdentity.user_id;
        const user = await userService.getCurrentUser(userId);

        const session = await userService.issueSession(user);
    }
}
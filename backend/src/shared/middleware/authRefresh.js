const crypto = require('node:crypto');
const hashRefreshToken = require('../utils/hashRefreshToken');
const refreshTokenRepository = require('../../modules/user/refreshToken.repository');
const AppError = require('../errors/AppError');

const authRefresh = async (req, res, next) => {
    try{
        const refreshToken = req.body.refreshToken;
        // console.log(`type of refreshToken: `, typeof refreshToken);
        // console.log('refresh token: ', refreshToken);
        if(typeof refreshToken !== 'string' || refreshToken.length === 0){
            return next(new AppError('Invalid or Missing token', 401));
        }

        const refreshTokenHash = hashRefreshToken(refreshToken);
        const session = await refreshTokenRepository.findRefreshTokenByHash(refreshTokenHash);
        if(!session){
            return next(new AppError('Invalid or Missing refresh token', 401));
        }

        const userId = session.user_id;
        req.userId = userId;
        return next();
    }catch(err){
        return next(err);
    }

}

module.exports = authRefresh;
const bcrypt = require('bcrypt');
const crypto = require('crypto');
const nodemailer = require('nodemailer');
const { Resend } = require('resend');
const jwt = require('jsonwebtoken');
const ms = require('ms');
const userRepo = require('./user.repository');
const passwordResetRepo = require('./passwordReset.repository');
const refreshTokenRepository = require('./refreshToken.repository');
const hashRefreshToken = require('../../shared/utils/hashRefreshToken');
const AppError = require('../../shared/errors/AppError');
const pool = require('../../config/db');
require('dotenv').config();

// two temporary utility functions ( will be moved to utils later)
// const hashRefreshToken = (token) => {
//     return crypto.createHash('sha256').update(token).digest('hex');
// }

const issueSession = async (user) => {
    
    const token = jwt.sign(
        {id: user.id, email: user.email},
        process.env.JWT_SECRET,
        {expiresIn: process.env.JWT_EXPIRES_IN}
    );
    
    const refreshToken = crypto.randomBytes(32).toString('base64');
    const refreshTokenHash = hashRefreshToken(refreshToken);
    const expiresAt = new Date(Date.now() + ms(process.env.REFRESH_TOKEN_EXPIRES_IN));

    // save this refreshTokenHash in the db (users table - add a new column 'refresh_token')
    // I am saving refresh token in a dedicated refresh_tokens table (logging out from one device doesn't automatically logges out user from other devoces)
    
    await refreshTokenRepository.createRefreshToken(user.id, refreshTokenHash, expiresAt);
    return {
        token,
        refreshToken,
        user: {
            id: user.id,
            username: user.username,
            email: user.email
        }
    }

}

const getCurrentUser = async (userId) => {
    const user = await userRepo.findUserById(userId);
    if(!user){
        throw new AppError('User Not Found', 404);
    }
    return user;
}

const signUpUser = async (username, email, password) => {
    // Validate user input
    if(!username || !email || !password){
        throw new AppError('Invalid or Missing fields', 400);
    }
    // check if user exists
    const existingUser = await userRepo.findUserByEmail(email);
    if(existingUser){
        throw new AppError('User already exists', 400);
    }
    // hash the password
    const hashedPassword = await bcrypt.hash(password, 10);
    // create new user - sign up
    const user = await userRepo.createUser(
        username,
        email,
        hashedPassword
    );
    return user;
}

const loginUser = async (email, password) => {
    
    const user = await userRepo.findUserByEmail(email);

    if(!user || !user.password){
        throw new AppError('Invalid or Missing Fields', 401);
    }

    const isValid = await bcrypt.compare(password, user.password);

    if(!isValid){
        throw new AppError('Invalid or Missing Fields', 401);
    }

    return await issueSession(user);
}

const logout = async(refreshToken) => {
    if(!refreshToken){
        throw new AppError('Refresh token is required', 400);
    }
    const refreshTokenHash = hashRefreshToken(refreshToken);
    // check if this refresh token is valid and exists in the db
    const refreshTokenExists = await refreshTokenRepository.findRefreshTokenByHash(refreshTokenHash);
    if(!refreshTokenExists){
        throw new AppError('Invalid or missing refresh token');
    }
    const result = await refreshTokenRepository.revokeRefreshToken(refreshTokenHash);
    return result;
}

const refresh = async (userId, refreshToken) => {

    const user = await userRepo.findUserById(userId);
    if(!user){
        throw new AppError('Invalid or Missing token', 401);
    }

    const oldRefreshTokenHash = hashRefreshToken(refreshToken);

    const newAccessToken = jwt.sign(
        {id: userId, email: user.email},
        process.env.JWT_SECRET,
        {expiresIn: process.env.JWT_EXPIRES_IN}
    );
 
    const newRefreshToken = crypto.randomBytes(32).toString('base64');
    const newRefreshTokenHash = hashRefreshToken(newRefreshToken);
    const refreshTokenExpiresAt = new Date(Date.now() + ms(process.env.REFRESH_TOKEN_EXPIRES_IN));

    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        
        const revokedSession = await refreshTokenRepository.revokeRefreshToken(oldRefreshTokenHash, client);
        if(!revokedSession){
            throw new AppError('Invalid, expired, or already used refresh token', 401);
        }

        await refreshTokenRepository.createRefreshToken(user.id, newRefreshTokenHash, refreshTokenExpiresAt, client);
        
        await client.query('COMMIT');

        return {
            newAccessToken,
            newRefreshToken
        };
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally{
        client.release();
    }
}

const forgotPassword = async (email) => {
   const user = await userRepo.findUserByEmail(email);
   if(!user){
    throw new AppError('Invalid or Missing Fields', 400);
   }

   const resetToken = crypto.randomBytes(32).toString('hex');
   const resetHash = crypto.createHash('sha256').update(resetToken).digest('hex');
   const expiresAt = new Date(Date.now() + 10*60*1000)
   // save token hash in db 
   await passwordResetRepo.createToken({
        userId: user.id,
        tokenHash: resetHash,
        expiresAt
    });

    // Send RAW token via RESEND
    const resend = new Resend(process.env.RESEND_API_KEY);
    const { data, error } = await resend.emails.send({
    from: 'onboarding@resend.dev',
    to: email,
    subject: 'BhagDaud Password Reset Token',
    html: `<p>Click on this below link to reset password:</p>
            <a href="http://localhost:5173/reset-password?token=${resetToken}">
                Reset Password
            </a>
        `
    });
    if(error){
        console.error({ error });
    }
    console.log({ data });
    
}

const resetPassword = async(token, newPassword) => {
    if(!token){
        throw new AppError('Invalid token', 400);
    }
    if(!newPassword || newPassword.length < 8){
        throw new AppError('Missing password', 400);
    }
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const verified = await passwordResetRepo.findValidToken({tokenHash});
    if(!verified){
        throw new AppError('Invalid token', 400);
    }
    const userId = verified.user_id;
    const tokenId = verified.id;
    const newPasswordHash = await bcrypt.hash(newPassword, 10);
    
    // update the password and mark token as used
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        const updatedUser = await userRepo.updateUserPassword(client, {userId, newPasswordHash});
        await passwordResetRepo.markTokenUsed(client, tokenId);
        await client.query('COMMIT');
        return updatedUser;
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
}
module.exports = {
    issueSession,
    getCurrentUser,
    signUpUser,
    loginUser,
    logout,
    refresh,
    forgotPassword,
    resetPassword
}
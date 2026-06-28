const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const userRepo = require('./user.repository');
const AppError = require('../../shared/errors/AppError');
require('dotenv').config();
const findUserByEmail = (email) => {
    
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
    const isValid = bcrypt.compare(password, user.password);
    if(!user || !isValid){
        throw new AppError('Invalid or Missing Fields', 400);
    }
    const token = await jwt.sign(
        {id: user.id, email: user.email},
        process.env.JWT_SECRET,
        {expiresIn: process.env.JWT_EXPIRES_IN}
    );
    return {
        token,
        user: {
            id: user.id,
            username: user.username,
            email: user.email
        }
    }
}

module.exports = {
    getCurrentUser,
    signUpUser,
    loginUser
}
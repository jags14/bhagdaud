const jwt = require('jsonwebtoken');
const AppError = require('../errors/AppError');

require('dotenv').config();
const authMiddleware = async (req, res, next) => {
    console.log(req.headers);
    const authHeader = req.headers.authorization;
    if(!authHeader || !authHeader.startsWith('Bearer')){
        return next(new AppError('Access Denied, Invalid token', 401));
    }

    const token = authHeader.split(' ')[1];
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET); // decodes the payload
        req.user = decoded;
        next();
        
        // req.user = {
        //     id,
        //     email,
        //     iat,
        //     exp
        // }
        //  req.user becomes available everywhere downstream
    } catch (error) {
        next(new AppError('Invalid or expired token', 401));
    }
}

module.exports = authMiddleware;
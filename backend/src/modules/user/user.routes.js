const userController = require('./user.controller');
const authMiddleware = require('../../shared/middleware/authMiddleware');
const catchAsync = require('../../shared/utils/asyncHandler');
const express = require('express');
const router = express.Router();

router.get('/me', authMiddleware, catchAsync(userController.getMe));
router.post('/signup', catchAsync(userController.signup));
router.post('/login', catchAsync(userController.login));

module.exports = router;
const userController = require('./user.controller');
const authMiddleware = require('../../shared/middleware/authMiddleware');
const authRefresh = require('../../shared/middleware/authRefresh');
const catchAsync = require('../../shared/utils/asyncHandler');
const express = require('express');
const router = express.Router();

router.get('/me', authMiddleware, catchAsync(userController.getMe));
router.post('/signup', catchAsync(userController.signup));
router.post('/login', catchAsync(userController.login));
router.post('/logout', authMiddleware, catchAsync(userController.logout));
router.post('/refresh', authRefresh, catchAsync(userController.refresh));
router.post('/forgot-password', catchAsync(userController.forgotPassword));
router.post('/reset-password', catchAsync(userController.resetPassword));

module.exports = router;
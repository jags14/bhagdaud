const oauthController = require('./oauth.controller');
const express = require('express');
const router = express.Router();
const catchAsync = require('../../shared/utils/asyncHandler');

router.get('/google', catchAsync(oauthController.googleLogin));
router.get('/google/callback', catchAsync(oauthController.googleCallback));
router.post('/exchange', catchAsync(oauthController.exchangeCode));

module.exports = router;
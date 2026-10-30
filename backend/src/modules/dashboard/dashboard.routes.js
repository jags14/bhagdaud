const express = require('express');
const router = express.Router();
const dashboardController = require('./dashboard.controller');
const authMiddleware = require('../../shared/middleware/authMiddleware');
const catchAsync = require('../../shared/utils/asyncHandler');

router.get('/feed', authMiddleware,catchAsync(dashboardController.dashboardFeed));
router.get('/currentWeek', authMiddleware, catchAsync(dashboardController.currentWeekDashboard));

module.exports = router;
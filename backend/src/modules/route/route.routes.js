const express = require('express');
const router = express.Router();
const routePointsController = require('./route.controller');
const authMiddleware = require('../../shared/middleware/authMiddleware');
const asyncHandler = require('../../shared/utils/asyncHandler');

router.get('/:activityId', authMiddleware, asyncHandler(routePointsController.fetchRoutePoint));
router.post('/:activityId', authMiddleware, asyncHandler(routePointsController.addRoutePoint));
// router.post('/:activityId/stop', authMiddleware)
module.exports = router;
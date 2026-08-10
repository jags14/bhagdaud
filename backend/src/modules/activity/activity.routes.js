const express = require('express')
const router = express.Router();
const activityController = require('./activity.controller');
const asyncHandler = require('../../shared/utils/asyncHandler');
const authMiddleware = require('../../shared/middleware/authMiddleware');

router.get('/', authMiddleware, asyncHandler(activityController.getMyActivities));
router.post('/', authMiddleware, asyncHandler(activityController.createActivity));
router.get('/:activityId', authMiddleware, asyncHandler(activityController.getActivityById));
router.patch('/:activityId', authMiddleware, asyncHandler(activityController.updateActivity));
router.post('/:activityId/stop', authMiddleware, asyncHandler(activityController.stopActivity));

module.exports = router;
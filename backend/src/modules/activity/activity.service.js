const AppError = require('../../shared/errors/AppError');
const activityRepository = require('./activity.repository');
const routeRepository = require('../route/route.repository');
const analyticsService = require('../analytics/analytics.service');
const ACTIVITY_VISIBILITY = require('../../shared/constants/activityVisibility');
const ACTIVITY_STATUS = require('../../shared/constants/activityStatus');
const ACTIVITY_TYPES = require('../../shared/constants/activityTypes');

const getActivityByUserId = async (userId, page, limit) => {
    const offset = (page - 1) * limit;
    const activities = await activityRepository.getActivitiesByUserId(userId, offset, limit);

    return activities;
}

const createActivity = async ({userId, activityType, title}) => {
    const startedAt = new Date();
    if(!activityType || !startedAt){
        console.log(`activityType: ${activityType}, startedAt: ${startedAt}`);
        throw new AppError('Missing/Invalid fields', 400);
    }
    if(!ACTIVITY_TYPES.includes(activityType)){
        throw new AppError('Invalid activity', 400);
    }
    const activity = await activityRepository.createActivity({
        userId,
        activityType,
        title,
        startedAt,
        visibility: visibility=ACTIVITY_VISIBILITY.PRIVATE,
        status: ACTIVITY_STATUS.IN_PROGRESS
    });

    return activity;
}

const getActivityById = async ({activityId, userId}) => {
   
    const activity = await activityRepository.getActivityById(activityId, userId);
    if(!activity){
        throw new AppError('Activity Not Found', 404);
    }
    const metrics = {};
    if(activity.status == 'COMPLETED'){
        metrics = {
            "duration": activity.duration_seconds,
            "distance": activity.distance_meters,
            "pace": activity.average_pace
        }
    }
    const routePoints = await routeRepository.getRoutePoints(activityId);

    return {
        "activity": activity,
        "metrics": metrics,
        "route_points": routePoints
    }

}

const getActivitiesByDateRange = async (userId, startDate, endDate) => {
    if(startDate > endDate){
        throw new Error('Invalid dates', 400);
    }
    const activities = await activityRepository.getActivitiesByDateRange(userId, startDate, endDate);
    // if activities is empty array, it is not a 404 error
    return activities;
   
}

const getRecentActivities = async(userId, limit = 10) => {
    return await activityRepository.getRecentActivities(userId, limit);
}

const updateActivity = async ({activityId, userId, title, activityType, visibility}) => {
    if (title === undefined && activityType === undefined && visibility === undefined) {
        throw new AppError('No fields to update', 400);
    }

    if (activityType !== undefined && !ACTIVITY_TYPES.includes(activityType)) {
        throw new AppError('Invalid activity', 400);
    }

    const allowedVisibility = ['public', 'private'];
    if (visibility !== undefined && !allowedVisibility.includes(visibility)) {
        throw new AppError('Invalid visibility', 400);
    }

    const activity = await activityRepository.getActivityById(activityId, userId);
    if (!activity) {
        throw new AppError('Activity Not Found', 404);
    }

    return activityRepository.patchActivity({
        activityId,
        userId,
        title,
        activityType,
        visibility
    });
}

const stopActivity = async ({activityId, userId}) => {
    const routePoints = await routeRepository.getRoutePoints(activityId);
    const activity = await activityRepository.getActivityById(activityId, userId);
    if(!activity){
        throw new AppError('Activity Not Found', 404);
    }
    const endedAt = new Date();
    const durationSeconds = Math.round((endedAt - activity.started_at)/1000);
    const {totalDistance, averagePace} = await analyticsService.calculateMetrics(routePoints, durationSeconds);
    return activityRepository.updateActivity({
        activityId,
        endedAt,
        durationSeconds,
        totalDistance,
        averagePace,
        visibility: ACTIVITY_VISIBILITY.PUBLIC,
        status: ACTIVITY_STATUS.COMPLETED
    });

}
module.exports = {
    getActivityByUserId,
    createActivity,
    getActivityById,
    getActivitiesByDateRange,
    getRecentActivities,
    updateActivity,
    stopActivity
}
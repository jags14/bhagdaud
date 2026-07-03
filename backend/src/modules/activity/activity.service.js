const AppError = require('../../shared/errors/AppError');
const activityRepository = require('./activity.repository');
const routeRepository = require('../route/route.repository');
const analyticsService = require('../analytics/analytics.service');

const getActivityByUserId = async (userId, page, limit) => {
    const offset = (page - 1) * limit;
    const activities = await activityRepository.getActivitiesByUserId(userId, offset, limit);

    return activities;
}

const createActivity = async ({userId, activityType, title, startedAt}) => {
    if(!activityType || !startedAt){
        console.log(`activityType: ${activityType}, startedAt: ${startedAt}`);
        throw new AppError('Missing/Invalid fields', 400);
    }
    const allowedActivity = ['walk', 'run', 'cycling', 'hiking'];
    if(!allowedActivity.includes(activityType)){
        throw new AppError('Invalid activity', 400);
    }
    const activity = await activityRepository.createActivity({userId, activityType, title, startedAt});

    return activity;
}

const stopActivity = async (activityId, activityEndedAt) => {
    const routePoints = await routeRepository.getRoutePoints(activityId);
    const activity = await activityRepository.getActivityById(activityId);
    const activityDurationSeconds = (activityEndedAt - activity.started_at)/1000;
    const {distance, pace} = analyticsService.calculateMetrics(routePoints, activityDurationMilliSeconds);
    return activityRepository.updateActivity(activityId, activityEndedAt, activityDurationSeconds, distance, pace, 'COMPLETED');

}
module.exports = {
    getActivityByUserId,
    createActivity,
    stopActivity
}
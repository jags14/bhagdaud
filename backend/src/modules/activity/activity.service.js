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

const stopActivity = async ({activityId, userId, endedAt}) => {
    const routePoints = await routeRepository.getRoutePoints(activityId);
    const activity = await activityRepository.getActivityById(activityId, userId);
    console.log(activity.started_at);
    if(!activity){
        throw new AppError('Activity Not Found', 404);
    }
    const durationSeconds = Math.round((endedAt - activity.started_at)/1000);
    console.log(durationSeconds);
    const {totalDistance, averagePace} = await analyticsService.calculateMetrics(routePoints, durationSeconds);
    console.log(`total distance run: `, totalDistance);
    return activityRepository.updateActivity({
        activityId,
        endedAt,
        durationSeconds,
        totalDistance,
        averagePace,
        status: 'COMPLETED'
    });

}
module.exports = {
    getActivityByUserId,
    createActivity,
    stopActivity
}
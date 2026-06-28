const AppError = require('../../shared/errors/AppError');
const routePointsRepository = require('./route.repository');

const addRoutePoint = async ({activityId, latitude, longitude, recordedAt}) => {
    console.log(`data: ${activityId}, ${latitude}, ${longitude}, ${recordedAt}`);
    if(!latitude || !longitude){
        throw new AppError('Missing/Invalid fields', 400);
    }
    const routePoint = await routePointsRepository.addRoutePoint(activityId, latitude, longitude, recordedAt);
    return routePoint;
}

const getRoutePoints = async (activityId) => {
    const routePoints = await routePointsRepository.getRoutePoints(activityId);
    return routePoints;
}

module.exports = {
    addRoutePoint,
    getRoutePoints
}
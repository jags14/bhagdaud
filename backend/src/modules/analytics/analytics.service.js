const haverineDistance =require('../../shared/utils/haversine');
const activityRepo = require('../activity/activity.repository');
const AppError = require('../../shared/errors/AppError');

const calculateMetrics = async (routePoints, durationSeconds) => {
    let totalDistance = 0;
    let averagePace = 0;
    if(routePoints.length < 2){
        throw new AppError('At least two route points are required to calculate metrics', 400);
    }
    for (let i = 0; i < routePoints.length - 1; i++) {
        totalDistance += haverineDistance(routePoints[i]['latitude'], routePoints[i]['longitude'], routePoints[i+1]['latitude'], routePoints[i+1]['longitude']);
    }
    totalDistance = Math.round(totalDistance);
    const durationMinutes = durationSeconds/60;
    const distanceKm = totalDistance/1000;
    if(totalDistance === 0){
        averagePace = 0;
    } else {
        averagePace = durationMinutes/distanceKm;
    }
    return {
        totalDistance,
        averagePace
    }
}

module.exports = {
    calculateMetrics
}
const haverineDistance =require('../../shared/utils/haversine');
const activityRepo = require('../activity/activity.repository');

const calculateMetrics = async (routePoints, activityDurationSeconds) => {
    let totalDistance = 0;
    for (let i = 0; i < routePoints.length - 1; i++) {
        
        totalDistance += haverineDistance(routePoints[i][latitude], routePoints[i][longitude], routePoints[i+1][latitude], routePoints[i+1][longitude]);

    }
    const activityDurationMinutes = activityDurationSeconds/60;
    const averagePace = activityDurationMinutes/totalDistance;
    return {
        totalDistance,
        averagePace
    }
}

module.exports = {
    calculateMetrics
}
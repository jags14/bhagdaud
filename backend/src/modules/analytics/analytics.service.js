const haverineDistance =require('../../shared/utils/haversine');

const calculateDistance = async (routePoints) => {
    let totalDistance = 0;
    for (let i = 0; i < routePoints.length - 1; i++) {
        
        totalDistance += haverineDistance(routePoints[i][latitude], routePoints[i][longitude], routePoints[i+1][latitude], routePoints[i+1][longitude]);

    }
    return totalDistance;
}

module.exports = calculateDistance;
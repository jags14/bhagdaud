const routePointsService = require('./route.service');

const addRoutePoint = async (req, res) => {
    const routePoint = await routePointsService.addRoutePoint({
        activityId: req.params.activityId,
        latitude: req.body.latitude,
        longitude: req.body.longitude,
        recordedAt: new Date()
    });

    res.status(201).json({
        message: 'success',
        data: routePoint
    });

}

const fetchRoutePoint = async (req, res) => {
    const routePoints = await routePointsService.getRoutePoints(req.params.activityId);

    res.status(200).json({
        message: 'route points fetched',
        data: routePoints
    });
}

module.exports = {
    addRoutePoint,
    fetchRoutePoint
}
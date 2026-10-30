const dashboardService = require('./dashboard.service');

const dashboardFeed = async (req, res) => {
    const userId = req.user.id;

    const feed = await dashboardService.dashboardFeed(userId);

    res.status(200).json({
        message: 'Current Activity Feed',
        data: feed
    });
}

const currentWeekDashboard = async (req, res) => {
    const userId = req.user.id;

    const currentWeekActivities = await dashboardService.currentWeekDashboard(userId);
    res.status(200).json({
        data: currentWeekActivities
    });
}
module.exports = {
    dashboardFeed,
    currentWeekDashboard
}
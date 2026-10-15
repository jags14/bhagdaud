const activityService = require('../activity/activity.service');

const dashboardStartActivity = async ({userId, activityType, title}) => {
    const activity = await activityService.createActivity({ userId, activityType, title});
}

const dashboardStopActivity = async () => {}

const currentWeekDashboard = async(userId) => {
    const now = new Date();
    const day = now.getDay();
    const daysSinceMonday = (day + 6) % 7;
    const thisMonday = new Date(now);
    thisMonday.setDate(now.getDate() - daysSinceMonday);
    thisMonday.setHours(0, 0, 0, 0);
    console.log(thisMonday);
    const nextMonday = new Date(thisMonday);
    nextMonday.setDate(thisMonday.getDate() + 7);
    
    const activities = await activityService.getActivitiesByDateRange(userId, thisMonday, nextMonday);
    const numberOfActivities = activities.length;
    const totalDistance = activities.reduce((total, activity) => {
        return total + Number(activity.distance_meters || 0)
    }, 0);
    const totalDuration = activities.reduce((total, activity) => {
        return total + Number(activity.duration_seconds);
    }, 0);
    const averagePace = totalDistance > 0 ? totalDuration/(totalDistance/1000) : 0;

    return {
        startDate: thisMonday,
        endDate: nextMonday,
        numberOfActivities,
        totalDistance,
        totalDuration,
        averagePace,
        activities
    };
}

const dashboardFeed = async (userId) => {
    // fetch recent activities to display in the feed
    const recentActivities = await activityService.getRecentActivities(userId);

    return recentActivities;
}

module.exports = {
    dashboardFeed,
    currentWeekDashboard
}
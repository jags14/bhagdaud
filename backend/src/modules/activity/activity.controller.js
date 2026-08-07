const activityService = require('./activity.service');

const createActivity = async (req, res) => {
    console.log(`req.body.activityType : ${req.body.activityType}`);
    // const {activityType, title} = req.body;
    const activity = await activityService.createActivity({
        userId: req.user.id,
        activityType: req.body.activityType, 
        title: req.body.title, 
        startedAt: new Date()
    });
    
    res.status(201).json({
        message: 'Activity created',
        data: activity
    });

};

const getMyActivities = async (req, res) => {
    let {page, limit} = req.query;
    // console.log(`page: ${page}, limit: ${limit}`);
    page = page ? page : 1;
    limit = limit ? limit : 10;
    console.log(`page: ${page}, limit: ${limit}`);
    const activities = await activityService.getActivityByUserId(req.user.id, page, limit);
    res.status(200).json({
        message: 'Activities fetched',
        data: activities
    });
}

const stopActivity = async (req, res) => {
    const activityId = req.params.activityId;
    const endedAt = new Date();
    const completedActivity = await activityService.stopActivity({
        activityId: activityId,
        userId: req.user.id,
        endedAt: endedAt
    });
    
    res.status(200).json({
        message: 'Activity Completed',
        data: completedActivity
    });
}

module.exports = {
    createActivity,
    getMyActivities,
    stopActivity
};
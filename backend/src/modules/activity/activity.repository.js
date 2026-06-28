const pool = require('../../config/db');

const createActivity = async ({userId, activityType, title, startedAt}) => {
    const result = await pool.query(
        `INSERT INTO activities (user_id, activity_type, title, started_at) VALUES ($1, $2, $3, $4) Returning *`,
        [
            userId, activityType, title, startedAt
        ]
    );
    return result.rows[0];
}

const getActivitiesByUserId = async (userId, offset, limit) => {
    const result = await pool.query(
        `SELECT *
        FROM activities 
        WHERE user_id = $1
        ORDER BY created_at DESC
        LIMIT ${limit}
        OFFSET ${offset}
        `, 
        [userId]
    );
    return result.rows;
}

module.exports = {
    createActivity,
    getActivitiesByUserId
}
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

const getActivitiesByDateRange = async (userId, startDate, endDate) => {
    const result = await pool.query(
        `SELECT *
        FROM activities
        WHERE user_id = $1
            AND status = 'COMPLETED'
            AND started_at >= $2
            AND started_at < $3
        ORDER BY started_at DESC
        `,
        [userId, startDate, endDate]
    )
    return result.rows;
}

const getRecentActivities = async (userId, limit) => {
    const result = await pool.query(
        `SELECT * FROM activities
        WHERE user_id = $1
            AND status = 'COMPLETED'
        ORDER BY started_at DESC
        LIMIT $2
        `,
        [userId, limit]
    );
    return result.rows;
}

const getActivityById = async (activityId, userId) => {
    const result = await pool.query(
        `SELECT * FROM activities WHERE id = $1 AND user_id = $2`,
        [activityId, userId]
    );
    return result.rows[0];
}

const updateActivity = async ({activityId, endedAt, durationSeconds, totalDistance, averagePace, status}) => {
    const sql = `
    UPDATE activities
    SET 
        ended_at = $1,
        duration_seconds = $2,
        distance_meters = $3,
        average_pace = $4,
        status = $5
    WHERE id = $6
    RETURNING *;
    `;
    const values = [endedAt, durationSeconds, totalDistance, averagePace, status, activityId];

    const result = await pool.query(sql, values);
    return result.rows[0];
}

const patchActivity = async ({activityId, userId, title, activityType, visibility}) => {
    const fields = [];
    const values = [];
    let paramIndex = 1;

    if (title !== undefined) {
        fields.push(`title = $${paramIndex++}`);
        values.push(title);
    }
    if (activityType !== undefined) {
        fields.push(`activity_type = $${paramIndex++}`);
        values.push(activityType);
    }
    if (visibility !== undefined) {

        fields.push(`visibility = $${paramIndex++}`);
        values.push(visibility);
    }

    values.push(activityId, userId);
    const sql = `
        UPDATE activities
        SET ${fields.join(', ')}
        WHERE id = $${paramIndex++} AND user_id = $${paramIndex}
        RETURNING *;
    `;

    const result = await pool.query(sql, values);
    return result.rows[0];
}

module.exports = {
    createActivity,
    getActivitiesByUserId,
    getActivitiesByDateRange,
    getRecentActivities,
    getActivityById,
    updateActivity,
    patchActivity
}
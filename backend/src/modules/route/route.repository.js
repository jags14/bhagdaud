const pool = require('../../config/db');

const addRoutePoint = async (activityId, latitude, longitude, recordedAt) => {
    const point = await pool.query(
        `INSERT INTO route_points (activity_id, latitude, longitude, recorded_at) 
         VALUES ($1, $2, $3, $4) RETURNING *`,
        [activityId, latitude, longitude, recordedAt]
    );
    return point.rows[0];
};

const getRoutePoints = async (activityId) => {
    const points = await pool.query(
        `SELECT * FROM route_points
         WHERE activity_id = $1
         ORDER BY recorded_at ASC`,
        [activityId]
    );
    return points.rows;
};

module.exports = {
    addRoutePoint,
    getRoutePoints
}
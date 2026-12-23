const pool = require('../../config/db');

const findUserByEmail = async (email, db = pool) => {
    const result = await db.query(
        `SELECT * FROM users WHERE email = $1`,
        [email]
    );
    return result.rows[0];
}

const findUserById = async (id, db = pool) => {
    const result = await db.query(
        `SELECT id, username, email, created_at
        FROM users
        WHERE id = $1`,
        [id]
    );
    return result.rows[0];
}

const createUser = async (username, email, password, db = pool) => {

    const result = await db.query(
        `INSERT INTO users (username, email, password) 
        VALUES ($1, $2, $3)
        Returning id, username, email, created_at`,
        [username, email, password]);
    return result.rows[0];

}

const updateUserPassword = async (client, {userId, newPasswordHash}) => {
    const result = await client.query(
        `
        UPDATE users
        SET password = $1
        WHERE id = $2
        RETURNING id, email
        `,
        [newPasswordHash, userId]
    );
    return result.rows[0];
}

module.exports = {
    findUserByEmail,
    findUserById,
    createUser,
    updateUserPassword
}
const pool = require('../../config/db');

const findIdentity = async (provider, providerUserId, db = pool) => {

    const result = await db.query(
        `SELECT
            ui.id AS identity_id,
            ui.provider,
            ui.provider_user_id,
            u.id AS user_id,
            u.username,
            u.email,
        FROM user_identities ui
        JOIN users u ON ui.user_id = u.id
        WHERE ui.provider = $1
            AND ui.provider_user_id = $2
        `,
        [provider, providerUserId]
    );

    return result.rows[0];
}

const createIdentity = async (userId, provider, providerUserId, email, db = pool) => {

    const result = await db.query(
        `INSERT INTO user_identities
            (user_id, provider, provider_user_id, email)
        VALUES ($1, $2, $3, $4)
        RETURNING *
        `,
        [userId, provider, providerUserId, email]
    );

    return result.rows[0];
}

module.exports = {
    findIdentity,
    createIdentity
}
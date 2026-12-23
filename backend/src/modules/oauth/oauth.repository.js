const pool = require('../../config/db');

const findIdentity = async (provider, providerUserId, db = pool) => {

    const result = await db.query(
        `SELECT
            ui.id AS identity_id,
            ui.provider,
            ui.provider_user_id,
            u.id,
            u.username,
            u.email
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

const createAuthCode = async (userId, codeHash, expiresAt, db = pool) => {

    const result = await db.query(
        `INSERT INTO auth_codes
            (user_id, code_hash, expires_at)
        VALUES ($1, $2, $3)
        RETURNING *
        `,
        [userId, codeHash, expiresAt]
    );

    return result.rows[0];
}

const findAuthCodeForUpdate = async (codeHash, db = pool) => {
    
    const result = await db.query(
        `SELECT user_id, expires_at, consumed_at 
        FROM auth_codes
        WHERE code_hash = $1
        FOR UPDATE
        `,
        [codeHash]
    );

    return result.rows[0];
}

const consumeAuthCode = async (codeHash, db=pool) => {
    const result = await db.query(
        `UPDATE auth_codes
        SET consumed_at = CURRENT_TIMESTAMP
        WHERE code_hash = $1
            AND consumed_at IS NULL
            AND expires_at > CURRENT_TIMESTAMP
        RETURNING *
        `,
        [codeHash]
    );

    return result.rows[0];
}

module.exports = {
    findIdentity,
    createIdentity,
    createAuthCode,
    findAuthCodeForUpdate,
    consumeAuthCode
}
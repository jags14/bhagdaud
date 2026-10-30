const pool = require('../../config/db');

const createRefreshToken = async (userId, refreshTokenHash, expiresAt, db=pool) => {
    // INSERT a new refresh token session
    const result = await db.query(
        `INSERT INTO refresh_tokens (user_id, token_hash, expires_at)
         VALUES ($1, $2, $3)
         RETURNING id, user_id, expires_at, created_at`,
         [userId, refreshTokenHash, expiresAt]
    );
    return result.rows[0]
}

const findRefreshTokenByHash = async (refreshTokenHash) => {
    const result = await pool.query(
        `SELECT id, user_id, expires_at
         FROM refresh_tokens
         WHERE token_hash = $1 
            AND revoked_at IS NULL
            AND expires_at > NOW()`,
        [refreshTokenHash]
    );
    return result.rows[0]
}

const revokeRefreshToken = async (refreshTokenHash, db=pool) => {
    const result = await db.query(
        `UPDATE refresh_tokens
        SET revoked_at = NOW()
        WHERE token_hash = $1
            AND revoked_at IS NULL
        RETURNING id`,
        [refreshTokenHash]
    );
    return result.rows[0];
}

module.exports = {
    createRefreshToken,
    findRefreshTokenByHash,
    revokeRefreshToken
}
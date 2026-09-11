const pool = require('../../config/db');

const createToken = async ({userId, tokenHash, expiresAt}) => {
    const result = await pool.query(
        `INSERT INTO password_reset_tokens
        (user_id, token_hash, expires_at)
        VALUES ($1, $2, $3)`,
        [userId, tokenHash, expiresAt]
    );
    return result.rows[0];
}

const findValidToken = async ({tokenHash}) => {
    const result = await pool.query(
        `SELECT * FROM password_reset_tokens
        WHERE token_hash = $1
            AND expires_at > NOW()
            AND used_at IS NULL`,
        [tokenHash]
    );
    return result.rows[0];
}

const markTokenUsed = async (client, tokenId) => {
    const result = await client.query(
        `UPDATE password_reset_tokens
        SET used_at=NOW()
        WHERE id=$1
        `,
        [tokenId]
    );
}

module.exports = {
    createToken,
    findValidToken,
    markTokenUsed
}
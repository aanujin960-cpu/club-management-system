
const db = require("../config/database");

const Profile = {
    async getById(userId) {
        const [rows] = await db.execute(
            `SELECT id, name, email, created_at
             FROM users
             WHERE id = ?`,
            [userId]
        );

        return rows[0];
    },

    async update(userId, name, email) {
        const [result] = await db.execute(
            `UPDATE users
             SET name = ?, email = ?
             WHERE id = ?`,
            [name, email, userId]
        );

        return result.affectedRows;
    },

    async getPassword(userId) {
        const [rows] = await db.execute(
            `SELECT password_hash
             FROM users
             WHERE id = ?`,
            [userId]
        );

        return rows[0];
    },

    async updatePassword(userId, passwordHash, oldHash) {
        const [result] = await db.execute(
            `UPDATE users
             SET password_hash = ?
             WHERE id = ? AND password_hash = ?`,
            [passwordHash, userId, oldHash]
        );

        return result.affectedRows;
    },

    async getClubs(userId) {
        const [rows] = await db.execute(
            `SELECT c.id, c.name, c.description,
                    m.role, m.joined_at
             FROM members m
             JOIN clubs c ON m.club_id = c.id
             WHERE m.user_id = ?`,
            [userId]
        );

        return rows;
    }
};

module.exports = Profile;

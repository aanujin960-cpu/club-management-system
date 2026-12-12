
const db = require("../config/database");

const Club = {
    async getAll() {
        const [rows] = await db.execute(
            "SELECT * FROM clubs ORDER BY id"
        );
        return rows;
    },

    async getById(id) {
        const [rows] = await db.execute(
            "SELECT * FROM clubs WHERE id = ?",
            [id]
        );
        return rows[0];
    },

    async getMyClubs(userId) {
        const [rows] = await db.execute(
            `SELECT clubs.*, members.role
             FROM clubs
             JOIN members ON clubs.id = members.club_id
             WHERE members.user_id = ?`,
            [userId]
        );
        return rows;
    },

    async update(id, name, description) {
        const [result] = await db.execute(
            `UPDATE clubs
             SET name = ?, description = ?
             WHERE id = ?`,
            [name, description, id]
        );
        return result.affectedRows;
    }
};

module.exports = Club;

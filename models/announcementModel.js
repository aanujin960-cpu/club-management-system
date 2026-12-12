
const db = require("../config/database");

const Announcement = {
    async getAll(clubId) {
        const [rows] = await db.execute(
            `SELECT announcements.*, users.name AS author_name
             FROM announcements
             JOIN users ON announcements.author_id = users.id
             WHERE announcements.club_id = ?
             ORDER BY announcements.created_at DESC`,
            [clubId]
        );

        return rows;
    },

    async create(clubId, authorId, title, content, priority) {
        const [result] = await db.execute(
            `INSERT INTO announcements
             (club_id, author_id, title, content, priority)
             VALUES (?, ?, ?, ?, ?)`,
            [clubId, authorId, title, content, priority]
        );

        return result.insertId;
    },

    async update(id, clubId, title, content, priority) {
        const [result] = await db.execute(
            `UPDATE announcements
             SET title = ?, content = ?, priority = ?
             WHERE id = ? AND club_id = ?`,
            [title, content, priority, id, clubId]
        );

        return result.affectedRows;
    },

    async remove(id, clubId) {
        const [result] = await db.execute(
            `DELETE FROM announcements
             WHERE id = ? AND club_id = ?`,
            [id, clubId]
        );

        return result.affectedRows;
    }
};

module.exports = Announcement;

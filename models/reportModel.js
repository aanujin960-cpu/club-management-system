
const db = require("../config/database");

const Report = {
    async getAll(clubId) {
        const [rows] = await db.execute(
            `SELECT r.*, u.name AS author_name
             FROM reports r
             JOIN users u ON r.author_id = u.id
             WHERE r.club_id = ?
             ORDER BY r.report_date DESC, r.id DESC`,
            [clubId]
        );

        return rows;
    },

    async getById(id, clubId) {
        const [rows] = await db.execute(
            `SELECT r.*, u.name AS author_name
             FROM reports r
             JOIN users u ON r.author_id = u.id
             WHERE r.id = ? AND r.club_id = ?`,
            [id, clubId]
        );

        return rows[0];
    },

    async create(clubId, authorId, data) {
        const [result] = await db.execute(
            `INSERT INTO reports
             (club_id, author_id, title, content, report_date)
             VALUES (?, ?, ?, ?, ?)`,
            [
                clubId,
                authorId,
                data.title,
                data.content,
                data.report_date
            ]
        );

        return result.insertId;
    },

    async update(id, clubId, data) {
        const [result] = await db.execute(
            `UPDATE reports
             SET title = ?, content = ?, report_date = ?
             WHERE id = ? AND club_id = ?`,
            [
                data.title,
                data.content,
                data.report_date,
                id,
                clubId
            ]
        );

        return result.affectedRows;
    },

    async remove(id, clubId) {
        const [result] = await db.execute(
            `DELETE FROM reports
             WHERE id = ? AND club_id = ?`,
            [id, clubId]
        );

        return result.affectedRows;
    }
};

module.exports = Report;

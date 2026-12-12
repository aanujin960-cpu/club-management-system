
const db = require("../config/database");

const Attendance = {
    async getAll(clubId) {
        const [rows] = await db.execute(
            `SELECT a.*, u.name AS member_name,
                    e.title AS event_title,
                    e.event_date
             FROM attendance a
             JOIN members m ON a.member_id = m.id
             JOIN users u ON m.user_id = u.id
             JOIN events e ON a.event_id = e.id
             WHERE e.club_id = ? AND m.club_id = ?
             ORDER BY e.event_date DESC`,
            [clubId, clubId]
        );

        return rows;
    },

    async getMy(clubId, userId) {
        const [rows] = await db.execute(
            `SELECT a.id, a.status, a.recorded_at,
                    e.title AS event_title,
                    e.event_date
             FROM attendance a
             JOIN members m ON a.member_id = m.id
             JOIN events e ON a.event_id = e.id
             WHERE m.club_id = ?
             AND e.club_id = ?
             AND m.user_id = ?
             ORDER BY e.event_date DESC`,
            [clubId, clubId, userId]
        );

        return rows;
    },

    async getByEvent(clubId, eventId) {
        const [rows] = await db.execute(
            `SELECT m.id AS member_id,
                    u.name AS member_name,
                    a.id AS attendance_id,
                    a.status
             FROM members m
             JOIN users u ON m.user_id = u.id
             JOIN events e ON e.club_id = m.club_id
             LEFT JOIN attendance a
                ON a.member_id = m.id
                AND a.event_id = e.id
             WHERE m.club_id = ?
             AND e.id = ?
             ORDER BY u.name`,
            [clubId, eventId]
        );

        return rows;
    },

    async create(clubId, eventId, memberId, status) {
        const [result] = await db.execute(
            `INSERT INTO attendance
                (event_id, member_id, status)
             SELECT e.id, m.id, ?
             FROM events e
             JOIN members m ON m.club_id = e.club_id
             WHERE e.id = ?
             AND m.id = ?
             AND e.club_id = ?`,
            [status, eventId, memberId, clubId]
        );

        return result.affectedRows
            ? result.insertId
            : null;
    },

    async update(id, clubId, status) {
        const [result] = await db.execute(
            `UPDATE attendance a
             JOIN events e ON a.event_id = e.id
             JOIN members m ON a.member_id = m.id
             SET a.status = ?,
                 a.recorded_at = CURRENT_TIMESTAMP
             WHERE a.id = ?
             AND e.club_id = ?
             AND m.club_id = ?`,
            [status, id, clubId, clubId]
        );

        return result.affectedRows;
    },

    async remove(id, clubId) {
        const [result] = await db.execute(
            `DELETE a FROM attendance a
             JOIN events e ON a.event_id = e.id
             JOIN members m ON a.member_id = m.id
             WHERE a.id = ?
             AND e.club_id = ?
             AND m.club_id = ?`,
            [id, clubId, clubId]
        );

        return result.affectedRows;
    }
};

module.exports = Attendance;


const db = require("../config/database");

const Event = {
    async getAll(clubId) {
        const [rows] = await db.execute(
            `SELECT * FROM events
             WHERE club_id = ?
             ORDER BY event_date ASC, start_time ASC`,
            [clubId]
        );

        return rows;
    },

    async create(clubId, data) {
        const [result] = await db.execute(
            `INSERT INTO events
             (club_id, title, description, event_date,
              start_time, end_time, location)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                clubId,
                data.title,
                data.description,
                data.event_date,
                data.start_time,
                data.end_time,
                data.location
            ]
        );

        return result.insertId;
    },

    async update(id, clubId, data) {
        const [result] = await db.execute(
            `UPDATE events
             SET title = ?, description = ?,
                 event_date = ?, start_time = ?,
                 end_time = ?, location = ?
             WHERE id = ? AND club_id = ?`,
            [
                data.title,
                data.description,
                data.event_date,
                data.start_time,
                data.end_time,
                data.location,
                id,
                clubId
            ]
        );

        return result.affectedRows;
    },

    async remove(id, clubId) {
        const [result] = await db.execute(
            `DELETE FROM events
             WHERE id = ? AND club_id = ?`,
            [id, clubId]
        );

        return result.affectedRows;
    }
};

module.exports = Event;

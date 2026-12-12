
const db = require("../config/database");

const Member = {
    async getByClub(clubId, role) {
        const [rows] = await db.execute(
            `SELECT members.id,
                    members.user_id,
                    users.name,
                    CASE WHEN ? = 'leader'
                         THEN users.email
                         ELSE NULL
                    END AS email,
                    members.role,
                    members.joined_at
             FROM members
             JOIN users ON members.user_id = users.id
             WHERE members.club_id = ?`,
            [role, clubId]
        );

        return rows;
    },

    async add(userId, clubId) {
        const [result] = await db.execute(
            `INSERT INTO members
             (user_id, club_id, role)
             VALUES (?, ?, 'member')`,
            [userId, clubId]
        );

        return result.insertId;
    },

    async remove(memberId, clubId) {
        const [result] = await db.execute(
            `DELETE FROM members
             WHERE id = ?
             AND club_id = ?
             AND role = 'member'`,
            [memberId, clubId]
        );

        return result.affectedRows;
    }
};

module.exports = Member;

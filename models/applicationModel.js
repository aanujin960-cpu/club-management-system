
const db = require("../config/database");

const Application = {
    async getAll(clubId) {
        const [rows] = await db.execute(
            `SELECT a.*, u.name, u.email
             FROM applications a
             JOIN users u ON a.user_id = u.id
             WHERE a.club_id = ?
             ORDER BY a.created_at DESC`,
            [clubId]
        );

        return rows;
    },

    async getMy(clubId, userId) {
        const [rows] = await db.execute(
            `SELECT * FROM applications
             WHERE club_id = ? AND user_id = ?
             ORDER BY created_at DESC`,
            [clubId, userId]
        );

        return rows;
    },

    async create(clubId, userId, reason) {
        const conn = await db.getConnection();

        try {
            await conn.beginTransaction();

            const [clubs] = await conn.execute(
                "SELECT id FROM clubs WHERE id = ? FOR UPDATE",
                [clubId]
            );

            if (!clubs.length) {
                await conn.rollback();
                return { error: "Club not found" };
            }

            const [members] = await conn.execute(
                `SELECT id FROM members
                 WHERE club_id = ? AND user_id = ?`,
                [clubId, userId]
            );

            if (members.length) {
                await conn.rollback();
                return { error: "Already a club member" };
            }

            const [pending] = await conn.execute(
                `SELECT id FROM applications
                 WHERE club_id = ? AND user_id = ?
                 AND status = 'pending'`,
                [clubId, userId]
            );

            if (pending.length) {
                await conn.rollback();
                return { error: "Application already pending" };
            }

            const [result] = await conn.execute(
                `INSERT INTO applications
                 (club_id, user_id, reason)
                 VALUES (?, ?, ?)`,
                [clubId, userId, reason]
            );

            await conn.commit();

            return { id: result.insertId };

        } catch (error) {
            await conn.rollback();
            throw error;
        } finally {
            conn.release();
        }
    },

    async updateStatus(id, clubId, status) {
        const conn = await db.getConnection();

        try {
            await conn.beginTransaction();

            await conn.execute(
                "SELECT id FROM clubs WHERE id = ? FOR UPDATE",
                [clubId]
            );

            const [rows] = await conn.execute(
                `SELECT * FROM applications
                 WHERE id = ? AND club_id = ?
                 AND status = 'pending'
                 FOR UPDATE`,
                [id, clubId]
            );

            if (!rows.length) {
                await conn.rollback();
                return false;
            }

            const application = rows[0];

            if (status === "approved") {
                await conn.execute(
                    `INSERT INTO members
                     (user_id, club_id, role)
                     VALUES (?, ?, 'member')
                     ON DUPLICATE KEY UPDATE id = id`,
                    [application.user_id, clubId]
                );
            }

            await conn.execute(
                `UPDATE applications
                 SET status = ?
                 WHERE id = ? AND club_id = ?`,
                [status, id, clubId]
            );

            await conn.commit();

            return true;

        } catch (error) {
            await conn.rollback();
            throw error;
        } finally {
            conn.release();
        }
    },

    async remove(id, clubId, userId) {
        const [result] = await db.execute(
            `DELETE FROM applications
             WHERE id = ?
             AND club_id = ?
             AND user_id = ?
             AND status = 'pending'`,
            [id, clubId, userId]
        );

        return result.affectedRows;
    }
};

module.exports = Application;

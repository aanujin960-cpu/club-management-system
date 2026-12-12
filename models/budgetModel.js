
const db = require("../config/database");

const Budget = {
    async getAll(clubId) {
        const [rows] = await db.execute(
            `SELECT * FROM transactions
             WHERE club_id = ?
             ORDER BY transaction_date DESC, id DESC`,
            [clubId]
        );

        return rows;
    },

    async getSummary(clubId) {
        const [rows] = await db.execute(
            `SELECT
                COALESCE(SUM(
                    CASE WHEN type = 'income'
                    THEN amount ELSE 0 END
                ), 0) AS total_income,

                COALESCE(SUM(
                    CASE WHEN type = 'expense'
                    THEN amount ELSE 0 END
                ), 0) AS total_expense,

                COALESCE(SUM(
                    CASE WHEN type = 'income'
                    THEN amount ELSE -amount END
                ), 0) AS balance

             FROM transactions
             WHERE club_id = ?`,
            [clubId]
        );

        return rows[0];
    },

    async create(clubId, data) {
        const [result] = await db.execute(
            `INSERT INTO transactions
             (club_id, title, type, amount,
              description, transaction_date)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [
                clubId,
                data.title,
                data.type,
                data.amount,
                data.description,
                data.transaction_date
            ]
        );

        return result.insertId;
    },

    async update(id, clubId, data) {
        const [result] = await db.execute(
            `UPDATE transactions
             SET title = ?,
                 type = ?,
                 amount = ?,
                 description = ?,
                 transaction_date = ?
             WHERE id = ? AND club_id = ?`,
            [
                data.title,
                data.type,
                data.amount,
                data.description,
                data.transaction_date,
                id,
                clubId
            ]
        );

        return result.affectedRows;
    },

    async remove(id, clubId) {
        const [result] = await db.execute(
            `DELETE FROM transactions
             WHERE id = ? AND club_id = ?`,
            [id, clubId]
        );

        return result.affectedRows;
    }
};

module.exports = Budget;

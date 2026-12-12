
const db = require("../config/database");

const User = {
    async findByEmail(email) {
        const [rows] = await db.execute(
            "SELECT * FROM users WHERE email = ?",
            [email]
        );

        return rows[0];
    },

    async findById(id) {
        const [rows] = await db.execute(
            "SELECT id, name, email, created_at FROM users WHERE id = ?",
            [id]
        );

        return rows[0];
    },

    async create(name, email, passwordHash) {
        const [result] = await db.execute(
            "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)",
            [name, email, passwordHash]
        );

        return result.insertId;
    }
};

module.exports = User;

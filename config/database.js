const mysql = require("mysql2/promise");

const pool = mysql.createPool({
    socketPath: process.env.DB_SOCKET,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    dateStrings: ["DATE"],
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

module.exports = pool;
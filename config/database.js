
const mysql = require("mysql2/promise");

const connection = process.env.DB_SOCKET
    ? {
        socketPath: process.env.DB_SOCKET
    }
    : {
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT || 3306)
    };

const pool = mysql.createPool({
    ...connection,

    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,

    dateStrings: ["DATE"],
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

module.exports = pool;

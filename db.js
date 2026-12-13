// Connection to the MySQL database.
// The details come from the .env file (never put the password in the code / GitHub).
require('dotenv').config();
const mysql = require('mysql2/promise');

// A pool keeps a few open connections and reuses them, so every request
// doesn't have to open a new connection to MySQL.
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || 'parkme',
  // Return DATETIME columns as text ("2026-11-02 08:10:00") instead of Date objects.
  dateStrings: true,
});

module.exports = pool;

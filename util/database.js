// Connection to MySQL. Creates a pool and exports its promise API.
// The password is read from the .env file, so it is not uploaded to GitHub.
require('dotenv').config();
const mysql = require('mysql2');

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || 'parkme',
  dateStrings: true, // dates come back as text: '2026-11-02 08:10:00'
});

module.exports = pool.promise();

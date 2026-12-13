// One-time setup: creates the "parkme" database and tables (schema.sql),
// then fills them with the starting data from the data/ folder.
// Run with:  npm run db:setup     (WARNING: deletes and recreates the tables)
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

const spots = require('../data/spots');
const parkings = require('../data/parkings');

async function setup() {
  // Connect without a database name, because "parkme" may not exist yet.
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    multipleStatements: true, // schema.sql has several statements
  });

  const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  await connection.query(schema);
  await connection.query('USE ' + (process.env.DB_NAME || 'parkme'));

  // Insert many rows in one query: VALUES ? with an array of arrays.
  await connection.query(
    'INSERT INTO spots (id, `row`, number, type, status) VALUES ?',
    [spots.map((s) => [s.id, s.row, s.number, s.type, s.status])]
  );

  await connection.query(
    'INSERT INTO parkings (id, spotId, studentName, plate, carType, entryTime, expectedExit, exitTime) VALUES ?',
    [parkings.map((p) => [p.id, p.spotId, p.studentName, p.plate, p.carType, p.entryTime, p.expectedExit, p.exitTime])]
  );

  console.log(`Done: ${spots.length} spots and ${parkings.length} parkings were saved to MySQL.`);
  await connection.end();
}

setup().catch((err) => {
  console.error('Setup failed:', err.message);
  process.exit(1);
});

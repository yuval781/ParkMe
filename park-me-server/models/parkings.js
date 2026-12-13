// Model for parkings: the only place that talks to the "parkings" table.
const db = require('../db');

// All parking records, newest first
exports.getAll = async () => {
  const [rows] = await db.query('SELECT * FROM parkings ORDER BY entryTime DESC');
  return rows;
};

// Cars that are still in the lot (no exit time yet)
exports.getActive = async () => {
  const [rows] = await db.query('SELECT * FROM parkings WHERE exitTime IS NULL ORDER BY entryTime DESC');
  return rows;
};

// One record by id, or undefined if it does not exist
exports.getById = async (id) => {
  const [rows] = await db.query('SELECT * FROM parkings WHERE id = ?', [id]);
  return rows[0];
};

// Filter by plate / spotId. Each filter is optional.
exports.search = async ({ plate, spotId }) => {
  let sql = 'SELECT * FROM parkings WHERE 1 = 1';
  const params = [];

  if (plate) {
    sql += ' AND plate = ?';
    params.push(plate);
  }
  if (spotId) {
    sql += ' AND spotId = ?';
    params.push(spotId);
  }

  const [rows] = await db.query(sql + ' ORDER BY entryTime DESC', params);
  return rows;
};

// Check-in: insert a record and return it (with the id MySQL gave it)
exports.add = async ({ spotId, studentName, plate, carType, entryTime, expectedExit }) => {
  const [result] = await db.query(
    'INSERT INTO parkings (spotId, studentName, plate, carType, entryTime, expectedExit, exitTime) VALUES (?, ?, ?, ?, ?, ?, NULL)',
    [spotId, studentName, plate, carType, entryTime || new Date(), expectedExit || null]
  );
  return exports.getById(result.insertId);
};

// Check-out (send exitTime) or extend the stay (send expectedExit).
// Returns the updated record, or undefined if the id does not exist.
exports.update = async (id, fields) => {
  const allowed = ['expectedExit', 'exitTime'];
  const sets = [];
  const params = [];

  for (const name of allowed) {
    if (fields[name] !== undefined) {
      sets.push(name + ' = ?');
      params.push(fields[name]);
    }
  }

  if (sets.length > 0) {
    params.push(id);
    await db.query('UPDATE parkings SET ' + sets.join(', ') + ' WHERE id = ?', params);
  }
  return exports.getById(id);
};

// Cancel a check-in. Returns true if a row was deleted.
exports.remove = async (id) => {
  const [result] = await db.query('DELETE FROM parkings WHERE id = ?', [id]);
  return result.affectedRows > 0;
};

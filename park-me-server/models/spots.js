// Model for spots: the only place that talks to the "spots" table.
// Every query uses "?" placeholders, so user input is never glued into the SQL
// (this is what prevents SQL injection).
const db = require('../db');

// All 200 spots, sorted A-01 .. J-20
exports.getAll = async () => {
  const [rows] = await db.query('SELECT * FROM spots ORDER BY id');
  return rows;
};

// One spot by id (e.g. 'C-14'), or undefined if it does not exist
exports.getById = async (id) => {
  const [rows] = await db.query('SELECT * FROM spots WHERE id = ?', [id]);
  return rows[0];
};

// Filter by status / type / row. Each filter is optional.
exports.search = async ({ status, type, row }) => {
  let sql = 'SELECT * FROM spots WHERE 1 = 1';
  const params = [];

  if (status) {
    sql += ' AND status = ?';
    params.push(status);
  }
  if (type) {
    sql += ' AND type = ?';
    params.push(type);
  }
  if (row) {
    sql += ' AND `row` = ?';
    params.push(row);
  }

  const [rows] = await db.query(sql + ' ORDER BY id', params);
  return rows;
};

// Counts for the summary screen, calculated by MySQL with GROUP BY
exports.getSummary = async () => {
  const [byStatus] = await db.query('SELECT status, COUNT(*) AS count FROM spots GROUP BY status');
  const [byRow] = await db.query("SELECT `row`, COUNT(*) AS count FROM spots WHERE status = 'free' GROUP BY `row`");
  const [byType] = await db.query("SELECT type, COUNT(*) AS count FROM spots WHERE status = 'free' GROUP BY type");

  const summary = {
    total: 0,
    free: 0,
    occupied: 0,
    reserved: 0,
    reported: 0,
    freeByRow: { A: 0, B: 0, C: 0, D: 0, E: 0, F: 0, G: 0, H: 0, I: 0, J: 0 },
    freeByType: { regular: 0, accessible: 0, staff: 0, ev: 0 },
  };

  for (const r of byStatus) {
    summary[r.status] = r.count;
    summary.total += r.count;
  }
  for (const r of byRow) summary.freeByRow[r.row] = r.count;
  for (const r of byType) summary.freeByType[r.type] = r.count;

  return summary;
};

// Insert a new spot and return it as saved in the database
exports.add = async ({ id, row, number, type, status }) => {
  await db.query(
    'INSERT INTO spots (id, `row`, number, type, status) VALUES (?, ?, ?, ?, ?)',
    [id, row, number, type || 'regular', status || 'free']
  );
  return exports.getById(id);
};

// Update only the fields that were sent (e.g. just { status: 'reported' }).
// Returns the updated spot, or undefined if the id does not exist.
exports.update = async (id, fields) => {
  const allowed = ['type', 'status'];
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
    await db.query('UPDATE spots SET ' + sets.join(', ') + ' WHERE id = ?', params);
  }
  return exports.getById(id);
};

// Delete a spot. Returns true if a row was deleted.
exports.remove = async (id) => {
  const [result] = await db.query('DELETE FROM spots WHERE id = ?', [id]);
  return result.affectedRows > 0;
};

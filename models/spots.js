// models/spots.js - all SQL for the spots table
const db = require('../util/database');

module.exports = class Spot {
  constructor(id, row, number, type, status) {
    this.id = id;
    this.row = row;
    this.number = number;
    this.type = type;
    this.status = status;
  }

  // Save this spot (INSERT)
  async save() {
    const [result] = await db.execute(
      'INSERT INTO spots (id, `row`, number, type, status) VALUES (?, ?, ?, ?, ?)',
      [this.id, this.row, this.number, this.type, this.status]
    );
    return result;
  }

  // All spots
  static async getAll() {
    const [rows] = await db.execute('SELECT * FROM spots ORDER BY id');
    return rows;
  }

  // One spot by id, e.g. 'C-14'
  static async getById(id) {
    const [rows] = await db.execute('SELECT * FROM spots WHERE id = ?', [id]);
    return rows[0];
  }

  // Spots by filters. Each filter is optional.
  static async search(status, type, row) {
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

    const [rows] = await db.execute(sql, params);
    return rows;
  }

  // Change the status of a spot (e.g. 'reported')
  static async updateStatus(id, status) {
    const [result] = await db.execute('UPDATE spots SET status = ? WHERE id = ?', [status, id]);
    return result;
  }

  // Delete a spot
  static async deleteById(id) {
    const [result] = await db.execute('DELETE FROM spots WHERE id = ?', [id]);
    return result;
  }
};

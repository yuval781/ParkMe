// models/parkings.js - all SQL for the parkings table
const db = require('../util/database');

module.exports = class Parking {
  constructor(spotId, studentName, plate, carType, entryTime, expectedExit) {
    this.spotId = spotId;
    this.studentName = studentName;
    this.plate = plate;
    this.carType = carType;
    this.entryTime = entryTime;
    this.expectedExit = expectedExit;
  }

  // Check-in: save this parking (INSERT). exitTime stays NULL.
  async save() {
    const [result] = await db.execute(
      'INSERT INTO parkings (spotId, studentName, plate, carType, entryTime, expectedExit) VALUES (?, ?, ?, ?, ?, ?)',
      [this.spotId, this.studentName, this.plate, this.carType, this.entryTime, this.expectedExit]
    );
    return result;
  }

  // All parking records
  static async getAll() {
    const [rows] = await db.execute('SELECT * FROM parkings');
    return rows;
  }

  // Cars that are still in the lot
  static async getActive() {
    const [rows] = await db.execute('SELECT * FROM parkings WHERE exitTime IS NULL');
    return rows;
  }

  // One record by id
  static async getById(id) {
    const [rows] = await db.execute('SELECT * FROM parkings WHERE id = ?', [id]);
    return rows[0];
  }

  // Records by filters. Each filter is optional.
  static async search(plate, spotId) {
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

    const [rows] = await db.execute(sql, params);
    return rows;
  }

  // Check-out (exitTime) or extend (expectedExit).
  // COALESCE keeps the old value when a field is not sent (null).
  static async update(id, exitTime, expectedExit) {
    const [result] = await db.execute(
      'UPDATE parkings SET exitTime = COALESCE(?, exitTime), expectedExit = COALESCE(?, expectedExit) WHERE id = ?',
      [exitTime, expectedExit, id]
    );
    return result;
  }

  // Cancel a check-in
  static async deleteById(id) {
    const [result] = await db.execute('DELETE FROM parkings WHERE id = ?', [id]);
    return result;
  }
};

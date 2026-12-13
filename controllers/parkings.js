// controllers/parkings.js
const Parking = require('../models/parkings');

// GET /api/parkings - all parking records
exports.getParkings = async (req, res) => {
  try {
    const parkings = await Parking.getAll();
    res.status(200).json(parkings);
  } catch (error) {
    console.error('Database error:', error);
    res.status(500).json({ message: 'Database error' });
  }
};

// GET /api/parkings/active - cars that are still in the lot
exports.getActiveParkings = async (req, res) => {
  try {
    const parkings = await Parking.getActive();
    res.status(200).json(parkings);
  } catch (error) {
    console.error('Database error:', error);
    res.status(500).json({ message: 'Database error' });
  }
};

// GET /api/parkings/search?plate=12-345-67&spotId=C-14
exports.searchParkings = async (req, res) => {
  try {
    const parkings = await Parking.search(req.query.plate, req.query.spotId);
    res.status(200).json(parkings);
  } catch (error) {
    console.error('Database error:', error);
    res.status(500).json({ message: 'Database error' });
  }
};

// GET /api/parkings/:id - one record, e.g. /api/parkings/4
exports.getParkingById = async (req, res) => {
  try {
    const parking = await Parking.getById(req.params.id);

    if (!parking) {
      return res.status(404).json({ message: 'Parking not found' });
    }
    res.status(200).json(parking);
  } catch (error) {
    console.error('Database error:', error);
    res.status(500).json({ message: 'Database error' });
  }
};

// POST /api/parkings - check-in
// body: { "spotId": "C-03", "studentName": "...", "plate": "11-222-33", "carType": "gasoline",
//         "entryTime": "2026-12-13 08:10", "expectedExit": "2026-12-13 16:00" }
exports.addParking = async (req, res) => {
  try {
    const { spotId, studentName, plate, carType, entryTime, expectedExit } = req.body;
    const parking = new Parking(spotId, studentName, plate, carType, entryTime, expectedExit ?? null);
    const result = await parking.save();
    res.status(201).json({ message: 'Parking saved', insertedId: result.insertId });
  } catch (error) {
    console.error('Database error:', error);
    res.status(500).json({ message: 'Database error' });
  }
};

// PUT /api/parkings/:id - check-out: { "exitTime": "2026-12-13 15:30" }
//                         or extend:  { "expectedExit": "2026-12-13 18:00" }
exports.updateParking = async (req, res) => {
  try {
    const result = await Parking.update(req.params.id, req.body.exitTime ?? null, req.body.expectedExit ?? null);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Parking not found' });
    }
    res.status(200).json({ message: 'Parking updated' });
  } catch (error) {
    console.error('Database error:', error);
    res.status(500).json({ message: 'Database error' });
  }
};

// DELETE /api/parkings/:id - cancel a check-in
exports.deleteParking = async (req, res) => {
  try {
    const result = await Parking.deleteById(req.params.id);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Parking not found' });
    }
    res.status(200).json({ message: 'Parking deleted' });
  } catch (error) {
    console.error('Database error:', error);
    res.status(500).json({ message: 'Database error' });
  }
};

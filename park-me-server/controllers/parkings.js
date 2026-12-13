// Controller for parkings: reads the request, calls the Model, sends JSON back.
const parkingsModel = require('../models/parkings');
const spotsModel = require('../models/spots');

// GET /api/parkings - all parking records (finished and active)
exports.getParkings = async (req, res) => {
  const parkings = await parkingsModel.getAll();
  res.json(parkings);
};

// GET /api/parkings/active - cars that are still in the lot
exports.getActiveParkings = async (req, res) => {
  const parkings = await parkingsModel.getActive();
  res.json(parkings);
};

// GET /api/parkings/search?plate=12-345-67&spotId=C-14
exports.searchParkings = async (req, res) => {
  const { plate, spotId } = req.query;
  const parkings = await parkingsModel.search({ plate, spotId });
  res.json(parkings);
};

// GET /api/parkings/:id - one record, e.g. /api/parkings/4
exports.getParkingById = async (req, res) => {
  const parking = await parkingsModel.getById(req.params.id);

  if (!parking) {
    return res.status(404).json({ error: 'Parking not found', id: req.params.id });
  }
  res.json(parking);
};

// POST /api/parkings - check-in.
// Body: { "spotId": "C-03", "studentName": "...", "plate": "12-345-67", "carType": "gasoline",
//         "entryTime": "2026-12-13 08:10", "expectedExit": "2026-12-13 16:00" }
exports.addParking = async (req, res) => {
  const { spotId, studentName, plate, carType, entryTime, expectedExit } = req.body || {};

  if (!spotId || !studentName || !plate || !carType) {
    return res.status(400).json({ error: 'spotId, studentName, plate and carType are required' });
  }
  if (!(await spotsModel.getById(spotId))) {
    return res.status(404).json({ error: 'Spot not found', id: spotId });
  }

  const parking = await parkingsModel.add({ spotId, studentName, plate, carType, entryTime, expectedExit });
  res.status(201).json(parking);
};

// PUT /api/parkings/:id - check-out: { "exitTime": "2026-12-13 15:30" }
//                         or extend:  { "expectedExit": "2026-12-13 18:00" }
exports.updateParking = async (req, res) => {
  const { expectedExit, exitTime } = req.body || {};

  if (expectedExit === undefined && exitTime === undefined) {
    return res.status(400).json({ error: 'Send exitTime and/or expectedExit to update' });
  }

  const parking = await parkingsModel.update(req.params.id, { expectedExit, exitTime });

  if (!parking) {
    return res.status(404).json({ error: 'Parking not found', id: req.params.id });
  }
  res.json(parking);
};

// DELETE /api/parkings/:id - cancel a check-in made by mistake
exports.deleteParking = async (req, res) => {
  const deleted = await parkingsModel.remove(req.params.id);

  if (!deleted) {
    return res.status(404).json({ error: 'Parking not found', id: req.params.id });
  }
  res.json({ message: 'Parking deleted', id: req.params.id });
};

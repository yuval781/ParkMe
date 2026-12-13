// Controller for spots: reads the request, calls the Model, sends JSON back.
// The functions are async because the database answers take time.
// (Express 5 sends any error thrown here to the error handler in app.js.)
const spotsModel = require('../models/spots');

const TYPES = ['regular', 'accessible', 'staff', 'ev'];
const STATUSES = ['free', 'occupied', 'reserved', 'reported'];

// GET /api/spots - all 200 spots
exports.getSpots = async (req, res) => {
  const spots = await spotsModel.getAll();
  res.json(spots);
};

// GET /api/spots/summary - counts by status, and free spots by row and by type
exports.getSummary = async (req, res) => {
  const summary = await spotsModel.getSummary();
  res.json(summary);
};

// GET /api/spots/search?status=free&type=ev&row=J
exports.searchSpots = async (req, res) => {
  const { status, type, row } = req.query;
  const spots = await spotsModel.search({ status, type, row });
  res.json(spots);
};

// GET /api/spots/:id - one spot, e.g. /api/spots/C-14
exports.getSpotById = async (req, res) => {
  const spot = await spotsModel.getById(req.params.id);

  if (!spot) {
    return res.status(404).json({ error: 'Spot not found', id: req.params.id });
  }
  res.json(spot);
};

// POST /api/spots - add a spot. Body: { "row": "K", "number": 1, "type": "regular" }
exports.addSpot = async (req, res) => {
  const { row, number, type, status } = req.body || {};

  if (!row || !/^[A-Z]$/.test(row) || !Number.isInteger(number) || number < 1 || number > 99) {
    return res.status(400).json({ error: 'row (one capital letter) and number (1-99) are required' });
  }
  if (type && !TYPES.includes(type)) {
    return res.status(400).json({ error: 'type must be one of: ' + TYPES.join(', ') });
  }
  if (status && !STATUSES.includes(status)) {
    return res.status(400).json({ error: 'status must be one of: ' + STATUSES.join(', ') });
  }

  // Build the id the same way as the starting data: "K-01"
  const id = row + '-' + String(number).padStart(2, '0');

  if (await spotsModel.getById(id)) {
    return res.status(409).json({ error: 'Spot already exists', id });
  }

  const spot = await spotsModel.add({ id, row, number, type, status });
  res.status(201).json(spot);
};

// PUT /api/spots/:id - e.g. body { "status": "reported" }
exports.updateSpot = async (req, res) => {
  const { type, status } = req.body || {};

  if (type === undefined && status === undefined) {
    return res.status(400).json({ error: 'Send type and/or status to update' });
  }
  if (type !== undefined && !TYPES.includes(type)) {
    return res.status(400).json({ error: 'type must be one of: ' + TYPES.join(', ') });
  }
  if (status !== undefined && !STATUSES.includes(status)) {
    return res.status(400).json({ error: 'status must be one of: ' + STATUSES.join(', ') });
  }

  const spot = await spotsModel.update(req.params.id, { type, status });

  if (!spot) {
    return res.status(404).json({ error: 'Spot not found', id: req.params.id });
  }
  res.json(spot);
};

// DELETE /api/spots/:id - remove a spot (its parking records are removed with it)
exports.deleteSpot = async (req, res) => {
  const deleted = await spotsModel.remove(req.params.id);

  if (!deleted) {
    return res.status(404).json({ error: 'Spot not found', id: req.params.id });
  }
  res.json({ message: 'Spot deleted', id: req.params.id });
};

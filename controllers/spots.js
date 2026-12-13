// controllers/spots.js
const Spot = require('../models/spots');

// GET /api/spots - all spots
exports.getSpots = async (req, res) => {
  try {
    const spots = await Spot.getAll();
    res.status(200).json(spots);
  } catch (error) {
    console.error('Database error:', error);
    res.status(500).json({ message: 'Database error' });
  }
};

// GET /api/spots/summary - counts calculated from all the spots
exports.getSummary = async (req, res) => {
  try {
    const spots = await Spot.getAll();

    const summary = {
      total: spots.length,
      free: 0,
      occupied: 0,
      reserved: 0,
      reported: 0,
      freeByRow: { A: 0, B: 0, C: 0, D: 0, E: 0, F: 0, G: 0, H: 0, I: 0, J: 0 },
      freeByType: { regular: 0, accessible: 0, staff: 0, ev: 0 },
    };

    for (const spot of spots) {
      summary[spot.status]++;

      if (spot.status === 'free') {
        summary.freeByRow[spot.row]++;
        summary.freeByType[spot.type]++;
      }
    }

    res.status(200).json(summary);
  } catch (error) {
    console.error('Database error:', error);
    res.status(500).json({ message: 'Database error' });
  }
};

// GET /api/spots/search?status=free&type=ev&row=J
exports.searchSpots = async (req, res) => {
  try {
    const spots = await Spot.search(req.query.status, req.query.type, req.query.row);
    res.status(200).json(spots);
  } catch (error) {
    console.error('Database error:', error);
    res.status(500).json({ message: 'Database error' });
  }
};

// GET /api/spots/:id - one spot, e.g. /api/spots/C-14
exports.getSpotById = async (req, res) => {
  try {
    const spot = await Spot.getById(req.params.id);

    if (!spot) {
      return res.status(404).json({ message: 'Spot not found' });
    }
    res.status(200).json(spot);
  } catch (error) {
    console.error('Database error:', error);
    res.status(500).json({ message: 'Database error' });
  }
};

// POST /api/spots - body: { "id": "K-01", "row": "K", "number": 1, "type": "regular", "status": "free" }
exports.addSpot = async (req, res) => {
  try {
    const { id, row, number, type, status } = req.body;
    const spot = new Spot(id, row, number, type ?? 'regular', status ?? 'free');
    await spot.save();
    res.status(201).json({ message: 'Spot saved', id: id });
  } catch (error) {
    console.error('Database error:', error);
    res.status(500).json({ message: 'Database error' });
  }
};

// PUT /api/spots/:id - body: { "status": "reported" }
exports.updateSpot = async (req, res) => {
  try {
    const result = await Spot.updateStatus(req.params.id, req.body.status);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Spot not found' });
    }
    res.status(200).json({ message: 'Spot updated' });
  } catch (error) {
    console.error('Database error:', error);
    res.status(500).json({ message: 'Database error' });
  }
};

// DELETE /api/spots/:id
exports.deleteSpot = async (req, res) => {
  try {
    const result = await Spot.deleteById(req.params.id);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Spot not found' });
    }
    res.status(200).json({ message: 'Spot deleted' });
  } catch (error) {
    console.error('Database error:', error);
    res.status(500).json({ message: 'Database error' });
  }
};

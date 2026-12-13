require('dotenv').config();
const express = require('express');
const spotsRouter = require('./routes/spots');
const parkingsRouter = require('./routes/parkings');

const app = express();
const PORT = process.env.PORT || 3000;

// Don't tell attackers which framework we run (removes the "X-Powered-By: Express" header).
app.disable('x-powered-by');

// Lets POST/PUT read a JSON body into req.body.
app.use(express.json());

// GET / - welcome message and a list of the routes
app.get('/', (req, res) => {
  res.json({
    project: 'PARK ME - חונים במכללה',
    description: 'Shows students which spots in the college parking lot are free, so they can park quickly and get to class on time.',
    routes: [
      'GET /api/spots',
      'GET /api/spots/summary',
      'GET /api/spots/search?status=&type=&row=',
      'GET /api/spots/:id',
      'POST /api/spots',
      'PUT /api/spots/:id',
      'DELETE /api/spots/:id',
      'GET /api/parkings',
      'GET /api/parkings/active',
      'GET /api/parkings/search?plate=&spotId=',
      'GET /api/parkings/:id',
      'POST /api/parkings',
      'PUT /api/parkings/:id',
      'DELETE /api/parkings/:id',
    ],
  });
});

app.use('/api/spots', spotsRouter);
app.use('/api/parkings', parkingsRouter);

// Registered last: it only runs when no route above matched the URL.
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found', path: req.path });
});

// Error handler (4 parameters). Any error in a controller or model ends up here,
// e.g. MySQL is down. We log the details on the server but don't send them to the client.
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON in request body' });
  }
  console.error(err);
  res.status(500).json({ error: 'Server error' });
});

app.listen(PORT, () => {
  console.log(`PARK ME server is running on http://localhost:${PORT}`);
});

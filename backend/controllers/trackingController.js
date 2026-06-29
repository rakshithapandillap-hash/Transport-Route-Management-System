const db = require('../config/db');

// Node paths for route coordinates simulation (to show actual movement on map)
const paths = {
  1: [ // Route A (bus_id: 1)
    { lat: 17.5142, lng: 78.4884 }, // Route A start
    { lat: 17.4916, lng: 78.4871 },
    { lat: 17.4694, lng: 78.4846 },
    { lat: 17.4488, lng: 78.4909 },
    { lat: 17.4384, lng: 78.4871 },
    { lat: 17.4318, lng: 78.4845 },
    { lat: 17.4214, lng: 78.4861 },
    { lat: 17.4070, lng: 78.4902 },
    { lat: 17.3934, lng: 78.4881 },
    { lat: 17.3850, lng: 78.4867 }  // School Campus (Destination)
  ],
  2: [ // Route B (bus_id: 2)
    { lat: 17.3832, lng: 78.6421 }, // Route B start
    { lat: 17.3884, lng: 78.6121 },
    { lat: 17.3954, lng: 78.5921 },
    { lat: 17.4026, lng: 78.5811 },
    { lat: 17.3934, lng: 78.5521 },
    { lat: 17.3853, lng: 78.5333 },
    { lat: 17.3744, lng: 78.5308 },
    { lat: 17.3684, lng: 78.5021 },
    { lat: 17.3784, lng: 78.4921 },
    { lat: 17.3850, lng: 78.4867 }  // School Campus (Destination)
  ],
  3: [ // Route C (bus_id: 3)
    { lat: 17.3239, lng: 78.4778 }, // Route C start
    { lat: 17.3334, lng: 78.4761 },
    { lat: 17.3424, lng: 78.4745 },
    { lat: 17.3514, lng: 78.4781 },
    { lat: 17.3584, lng: 78.4821 },
    { lat: 17.3654, lng: 78.4841 },
    { lat: 17.3734, lng: 78.4851 },
    { lat: 17.3850, lng: 78.4867 }  // School Campus (Destination)
  ]
};

// Track active step index in memory for each route
const activeIndices = { 1: 0, 2: 0, 3: 0 };

// Get coordinates for all buses
const getBusLocations = async (req, res) => {
  try {
    const locations = await db.query(`
      SELECT bl.*, b.bus_number, b.status, r.route_name, r.route_number
      FROM bus_locations bl
      JOIN buses b ON bl.bus_id = b.id
      LEFT JOIN routes r ON b.route_id = r.id
    `);
    res.json(locations);
  } catch (err) {
    res.status(500).json({ message: 'Error retrieving bus locations.', error: err.message });
  }
};

// Get single bus coordinates by Bus ID
const getBusLocationById = async (req, res) => {
  const { busId } = req.params;
  try {
    const rows = await db.query(`
      SELECT bl.*, b.bus_number, b.status
      FROM bus_locations bl
      JOIN buses b ON bl.bus_id = b.id
      WHERE bl.bus_id = ?
    `, [busId]);

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Bus location not found.' });
    }
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Error retrieving bus coordinates.', error: err.message });
  }
};

// Get coordinates of a student's assigned bus for parent dashboard
const getStudentBusLocation = async (req, res) => {
  const { studentId } = req.params;
  try {
    const rows = await db.query(`
      SELECT bl.*, b.bus_number, b.status AS bus_status, d.name AS driver_name, d.phone AS driver_phone
      FROM students s
      JOIN buses b ON s.bus_id = b.id
      JOIN bus_locations bl ON bl.bus_id = b.id
      LEFT JOIN drivers d ON d.bus_id = b.id
      WHERE s.id = ?
    `, [studentId]);

    if (rows.length === 0) {
      return res.status(404).json({ message: 'No active bus tracking available for this student.' });
    }
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Error retrieving student bus location.', error: err.message });
  }
};

// Update bus coordinates manually or via simulation trigger
const updateBusLocation = async (req, res) => {
  const { busId } = req.params;
  const { latitude, longitude, speed } = req.body;

  if (latitude === undefined || longitude === undefined) {
    return res.status(400).json({ message: 'Latitude and Longitude are required.' });
  }

  try {
    // Check if location entry exists
    const rows = await db.query('SELECT id FROM bus_locations WHERE bus_id = ?', [busId]);
    
    if (rows.length > 0) {
      await db.query(
        'UPDATE bus_locations SET latitude = ?, longitude = ?, speed = ?, last_updated = CURRENT_TIMESTAMP WHERE bus_id = ?',
        [parseFloat(latitude), parseFloat(longitude), speed !== undefined ? parseFloat(speed) : 20.0, parseInt(busId)]
      );
    } else {
      await db.query(
        'INSERT INTO bus_locations (bus_id, latitude, longitude, speed) VALUES (?, ?, ?, ?)',
        [parseInt(busId), parseFloat(latitude), parseFloat(longitude), speed !== undefined ? parseFloat(speed) : 20.0]
      );
    }

    res.json({ message: 'Bus location updated successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Error updating bus location.', error: err.message });
  }
};

// Background coordinate advancement job (Interval timer)
const startLocationSimulation = () => {
  console.log('Initiating Background GPS Simulation Job...');
  
  setInterval(async () => {
    try {
      const isSqlite = db.isSqlite();
      
      for (const busId of [1, 2, 3]) {
        const path = paths[busId];
        if (!path) continue;

        let currentIndex = activeIndices[busId];
        // Move to the next index, loop back when reaching the end
        let nextIndex = (currentIndex + 1) % path.length;
        activeIndices[busId] = nextIndex;

        const nextCoord = path[nextIndex];
        const speed = nextIndex === path.length - 1 ? 0.0 : 35.0; // Speed is 0 at destination

        // Update database with new coordinates
        // SQLITE / MYSQL safe update query:
        await db.query(
          `UPDATE bus_locations 
           SET latitude = ?, longitude = ?, speed = ?, 
               last_updated = ${isSqlite ? "datetime('now')" : "CURRENT_TIMESTAMP"} 
           WHERE bus_id = ?`,
          [nextCoord.lat, nextCoord.lng, speed, busId]
        );
      }
    } catch (err) {
      console.error('GPS Simulation Tick failed:', err.message);
    }
  }, 6000); // Trigger coordinates change every 6 seconds
};

const reportBusDelay = async (req, res) => {
  const { busId } = req.params;
  const { minutes, reason } = req.body;

  if (!minutes || !reason) {
    return res.status(400).json({ message: 'Minutes and reason are required.' });
  }

  try {
    const busRows = await db.query('SELECT bus_number, route_id FROM buses WHERE id = ?', [busId]);
    if (busRows.length === 0) {
      return res.status(404).json({ message: 'Bus not found.' });
    }

    const bus = busRows[0];
    const message = `Delay Alert: Bus ${bus.bus_number} is running ${minutes} minutes late due to ${reason}.`;

    await db.query(
      'INSERT INTO notifications (type, message, target_role, target_id) VALUES (?, ?, ?, ?)',
      ['Delay', message, 'Parent', null]
    );

    res.json({ message: 'Delay reported successfully and parents notified.' });
  } catch (err) {
    res.status(500).json({ message: 'Error reporting bus delay.', error: err.message });
  }
};

module.exports = {
  getBusLocations,
  getBusLocationById,
  getStudentBusLocation,
  updateBusLocation,
  startLocationSimulation,
  reportBusDelay
};


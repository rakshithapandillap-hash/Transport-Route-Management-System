const db = require('../config/db');

// --- ROUTE CRUD ---

// Get all routes with student counts and assigned bus details
const getRoutes = async (req, res) => {
  try {
    const routes = await db.query(`
      SELECT r.*, 
             b.bus_number, b.id AS bus_id,
             (SELECT COUNT(*) FROM students s WHERE s.route_id = r.id) AS student_count,
             (SELECT COUNT(*) FROM pickup_points p WHERE p.route_id = r.id) AS pickup_count
      FROM routes r
      LEFT JOIN buses b ON b.route_id = r.id
      ORDER BY r.id DESC
    `);
    res.json(routes);
  } catch (err) {
    res.status(500).json({ message: 'Error retrieving routes.', error: err.message });
  }
};

// Get single route by ID
const getRouteById = async (req, res) => {
  const { id } = req.params;
  try {
    const rows = await db.query(`
      SELECT r.*, b.bus_number, b.id AS bus_id
      FROM routes r
      LEFT JOIN buses b ON b.route_id = r.id
      WHERE r.id = ?
    `, [id]);

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Route not found.' });
    }

    const route = rows[0];

    // Fetch associated pickup points for this route
    const pickups = await db.query(
      'SELECT id, name, landmark, latitude, longitude FROM pickup_points WHERE route_id = ? ORDER BY id ASC',
      [id]
    );

    // Fetch assigned students
    const students = await db.query(`
      SELECT s.id, s.student_id_card, s.name, s.class_name, p.name AS pickup_point_name 
      FROM students s
      LEFT JOIN pickup_points p ON s.pickup_point_id = p.id
      WHERE s.route_id = ?
      ORDER BY s.name ASC
    `, [id]);

    res.json({
      ...route,
      pickup_points: pickups,
      students: students
    });
  } catch (err) {
    res.status(500).json({ message: 'Error retrieving route details.', error: err.message });
  }
};

// Create a new route
const createRoute = async (req, res) => {
  const { route_name, route_number, start_location, end_location, distance } = req.body;

  if (!route_name || !route_number || !start_location || !end_location || distance === undefined) {
    return res.status(400).json({ message: 'Missing required route fields.' });
  }

  try {
    const result = await db.query(
      `INSERT INTO routes (route_name, route_number, start_location, end_location, distance) 
       VALUES (?, ?, ?, ?, ?)`,
      [
        route_name,
        route_number,
        start_location,
        end_location,
        parseFloat(distance)
      ]
    );
    res.status(201).json({ message: 'Route created successfully.', routeId: result.insertId });
  } catch (err) {
    if (err.message.includes('UNIQUE constraint') || err.message.includes('Duplicate entry')) {
      return res.status(400).json({ message: 'Route number already exists.' });
    }
    res.status(500).json({ message: 'Error creating route.', error: err.message });
  }
};

// Update an existing route
const updateRoute = async (req, res) => {
  const { id } = req.params;
  const { route_name, route_number, start_location, end_location, distance } = req.body;

  try {
    // Check if route exists
    const routeRows = await db.query('SELECT id FROM routes WHERE id = ?', [id]);
    if (routeRows.length === 0) {
      return res.status(404).json({ message: 'Route not found.' });
    }

    await db.query(
      `UPDATE routes SET 
        route_name = COALESCE(?, route_name),
        route_number = COALESCE(?, route_number),
        start_location = COALESCE(?, start_location),
        end_location = COALESCE(?, end_location),
        distance = COALESCE(?, distance)
       WHERE id = ?`,
      [
        route_name,
        route_number,
        start_location,
        end_location,
        distance !== undefined ? parseFloat(distance) : null,
        id
      ]
    );

    res.json({ message: 'Route updated successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Error updating route.', error: err.message });
  }
};

// Delete a route
const deleteRoute = async (req, res) => {
  const { id } = req.params;
  try {
    const routeRows = await db.query('SELECT id FROM routes WHERE id = ?', [id]);
    if (routeRows.length === 0) {
      return res.status(404).json({ message: 'Route not found.' });
    }

    await db.query('DELETE FROM routes WHERE id = ?', [id]);
    res.json({ message: 'Route deleted successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting route.', error: err.message });
  }
};

// --- PICKUP POINT CRUD ---

// Get pickup points (all, or filtered by route_id)
const getPickupPoints = async (req, res) => {
  const { route_id } = req.query;
  try {
    let queryStr = `
      SELECT p.*, r.route_name, r.route_number 
      FROM pickup_points p
      LEFT JOIN routes r ON p.route_id = r.id
    `;
    let params = [];
    if (route_id) {
      queryStr += ' WHERE p.route_id = ?';
      params.push(parseInt(route_id));
    }
    queryStr += ' ORDER BY p.id DESC';
    
    const pickups = await db.query(queryStr, params);
    res.json(pickups);
  } catch (err) {
    res.status(500).json({ message: 'Error retrieving pickup points.', error: err.message });
  }
};

// Create a pickup point
const createPickupPoint = async (req, res) => {
  const { name, landmark, route_id, latitude, longitude } = req.body;

  if (!name || !landmark || !route_id) {
    return res.status(400).json({ message: 'Name, landmark, and route ID are required.' });
  }

  // Use reasonable coordinates if not provided (defaulting near Hyderabad center: 17.3850, 78.4867)
  const lat = latitude !== undefined ? parseFloat(latitude) : 17.3850;
  const lng = longitude !== undefined ? parseFloat(longitude) : 78.4867;

  try {
    const result = await db.query(
      `INSERT INTO pickup_points (name, landmark, route_id, latitude, longitude) 
       VALUES (?, ?, ?, ?, ?)`,
      [name, landmark, parseInt(route_id), lat, lng]
    );
    res.status(201).json({ message: 'Pickup point created successfully.', pickupId: result.insertId });
  } catch (err) {
    res.status(500).json({ message: 'Error creating pickup point.', error: err.message });
  }
};

// Update a pickup point
const updatePickupPoint = async (req, res) => {
  const { id } = req.params;
  const { name, landmark, route_id, latitude, longitude } = req.body;

  try {
    const pickupRows = await db.query('SELECT id FROM pickup_points WHERE id = ?', [id]);
    if (pickupRows.length === 0) {
      return res.status(404).json({ message: 'Pickup point not found.' });
    }

    await db.query(
      `UPDATE pickup_points SET 
        name = COALESCE(?, name),
        landmark = COALESCE(?, landmark),
        route_id = COALESCE(?, route_id),
        latitude = COALESCE(?, latitude),
        longitude = COALESCE(?, longitude)
       WHERE id = ?`,
      [
        name,
        landmark,
        route_id ? parseInt(route_id) : null,
        latitude !== undefined ? parseFloat(latitude) : null,
        longitude !== undefined ? parseFloat(longitude) : null,
        id
      ]
    );

    res.json({ message: 'Pickup point updated successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Error updating pickup point.', error: err.message });
  }
};

// Delete a pickup point
const deletePickupPoint = async (req, res) => {
  const { id } = req.params;
  try {
    const pickupRows = await db.query('SELECT id FROM pickup_points WHERE id = ?', [id]);
    if (pickupRows.length === 0) {
      return res.status(404).json({ message: 'Pickup point not found.' });
    }

    await db.query('DELETE FROM pickup_points WHERE id = ?', [id]);
    res.json({ message: 'Pickup point deleted successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting pickup point.', error: err.message });
  }
};

const getRouteRecommendations = async (req, res) => {
  try {
    const analysis = await db.query(`
      SELECT r.id AS route_id, r.route_name, r.route_number, r.distance,
             b.bus_number, b.capacity AS bus_capacity, b.id AS bus_id,
             (SELECT COUNT(*) FROM students s WHERE s.route_id = r.id) AS student_count
      FROM routes r
      LEFT JOIN buses b ON b.route_id = r.id
      GROUP BY r.id, b.id
    `);

    const recommendations = [];

    analysis.forEach(row => {
      const studentCount = row.student_count || 0;
      const capacity = row.bus_capacity || 0;
      const busNumber = row.bus_number || 'None';

      if (!row.bus_id) {
        recommendations.push({
          type: 'Warning',
          title: `No Bus Assigned to Route ${row.route_number}`,
          description: `Route "${row.route_name}" has ${studentCount} students assigned, but no active bus assigned to run the route.`,
          action: 'Assign a bus immediately.'
        });
      } else if (studentCount > capacity) {
        recommendations.push({
          type: 'Danger',
          title: `Overloaded Bus on Route ${row.route_number}`,
          description: `Route "${row.route_name}" is assigned to Bus ${busNumber} which is overloaded (${studentCount} students assigned for a capacity of ${capacity}).`,
          action: 'Reassign to a larger capacity bus or split the route stops.'
        });
      } else if (capacity > 0 && (studentCount / capacity) >= 0.85) {
        recommendations.push({
          type: 'Warning',
          title: `High Occupancy on Route ${row.route_number}`,
          description: `Bus ${busNumber} on Route "${row.route_name}" is running at ${Math.round((studentCount / capacity) * 100)}% capacity (${studentCount}/${capacity}).`,
          action: 'Monitor route growth or consider adding another stop vehicle.'
        });
      } else if (studentCount === 0) {
        recommendations.push({
          type: 'Info',
          title: `Zero Enrollment on Route ${row.route_number}`,
          description: `Route "${row.route_name}" has no registered students.`,
          action: 'Consider suspending or merging this route.'
        });
      }
    });

    res.json({
      metrics: {
        totalRoutesAnalyzed: analysis.length,
        potentialIssuesFound: recommendations.length,
      },
      recommendations
    });
  } catch (err) {
    res.status(500).json({ message: 'Error running route recommendations heuristics.', error: err.message });
  }
};

module.exports = {
  getRoutes,
  getRouteById,
  createRoute,
  updateRoute,
  deleteRoute,
  getPickupPoints,
  createPickupPoint,
  updatePickupPoint,
  deletePickupPoint,
  getRouteRecommendations
};


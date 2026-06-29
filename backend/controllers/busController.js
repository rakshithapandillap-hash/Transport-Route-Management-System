const db = require('../config/db');

// Get all buses with their assigned route and driver details
const getBuses = async (req, res) => {
  try {
    const buses = await db.query(`
      SELECT b.*, 
             r.route_name, r.route_number,
             d.name AS driver_name, d.id AS driver_id
      FROM buses b
      LEFT JOIN routes r ON b.route_id = r.id
      LEFT JOIN drivers d ON d.bus_id = b.id
      ORDER BY b.id DESC
    `);
    res.json(buses);
  } catch (err) {
    res.status(500).json({ message: 'Error retrieving buses.', error: err.message });
  }
};

// Get single bus by ID
const getBusById = async (req, res) => {
  const { id } = req.params;
  try {
    const rows = await db.query(`
      SELECT b.*, 
             r.route_name, r.route_number,
             d.name AS driver_name, d.id AS driver_id
      FROM buses b
      LEFT JOIN routes r ON b.route_id = r.id
      LEFT JOIN drivers d ON d.bus_id = b.id
      WHERE b.id = ?
    `, [id]);
    
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Bus not found.' });
    }
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Error retrieving bus details.', error: err.message });
  }
};

// Create a new bus
const createBus = async (req, res) => {
  const { bus_number, capacity, route_id, status } = req.body;

  if (!bus_number || !capacity) {
    return res.status(400).json({ message: 'Bus number and capacity are required.' });
  }

  try {
    const result = await db.query(
      `INSERT INTO buses (bus_number, capacity, route_id, status) 
       VALUES (?, ?, ?, ?)`,
      [
        bus_number,
        parseInt(capacity),
        route_id ? parseInt(route_id) : null,
        status || 'Active'
      ]
    );
    const busId = result.insertId;

    // Initialize bus location in GPS tracking system
    // Set to coordinates of the school by default (St. Mary Campus: 12.9716, 77.5946)
    await db.query(
      'INSERT INTO bus_locations (bus_id, latitude, longitude, speed) VALUES (?, ?, ?, ?)',
      [busId, 12.9716, 77.5946, 0.0]
    );

    res.status(201).json({ message: 'Bus added successfully.', busId });
  } catch (err) {
    if (err.message.includes('UNIQUE constraint') || err.message.includes('Duplicate entry')) {
      return res.status(400).json({ message: 'Bus number already exists.' });
    }
    res.status(500).json({ message: 'Error creating bus.', error: err.message });
  }
};

// Update an existing bus
const updateBus = async (req, res) => {
  const { id } = req.params;
  const { bus_number, capacity, route_id, status } = req.body;

  try {
    // Check if bus exists
    const busRows = await db.query('SELECT id FROM buses WHERE id = ?', [id]);
    if (busRows.length === 0) {
      return res.status(404).json({ message: 'Bus not found.' });
    }

    await db.query(
      `UPDATE buses SET 
        bus_number = COALESCE(?, bus_number),
        capacity = COALESCE(?, capacity),
        route_id = ?,
        status = COALESCE(?, status)
       WHERE id = ?`,
      [
        bus_number,
        capacity !== undefined ? parseInt(capacity) : null,
        route_id ? parseInt(route_id) : null,
        status,
        id
      ]
    );

    res.json({ message: 'Bus details updated successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Error updating bus details.', error: err.message });
  }
};

// Delete a bus
const deleteBus = async (req, res) => {
  const { id } = req.params;
  try {
    const busRows = await db.query('SELECT id FROM buses WHERE id = ?', [id]);
    if (busRows.length === 0) {
      return res.status(404).json({ message: 'Bus not found.' });
    }

    // Bus locations, driver assignments, student assignments will handle deletes due to constraints or database cascades
    await db.query('DELETE FROM buses WHERE id = ?', [id]);
    res.json({ message: 'Bus deleted successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting bus.', error: err.message });
  }
};

module.exports = {
  getBuses,
  getBusById,
  createBus,
  updateBus,
  deleteBus
};

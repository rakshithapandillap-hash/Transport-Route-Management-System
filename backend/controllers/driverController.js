const db = require('../config/db');

// Get all drivers with assigned bus details
const getDrivers = async (req, res) => {
  try {
    const drivers = await db.query(`
      SELECT d.*, b.bus_number 
      FROM drivers d
      LEFT JOIN buses b ON d.bus_id = b.id
      ORDER BY d.id DESC
    `);
    res.json(drivers);
  } catch (err) {
    res.status(500).json({ message: 'Error retrieving drivers.', error: err.message });
  }
};

// Get single driver by ID
const getDriverById = async (req, res) => {
  const { id } = req.params;
  try {
    const rows = await db.query(`
      SELECT d.*, b.bus_number 
      FROM drivers d
      LEFT JOIN buses b ON d.bus_id = b.id
      WHERE d.id = ?
    `, [id]);
    
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Driver not found.' });
    }
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Error retrieving driver details.', error: err.message });
  }
};

// Create a new driver
const createDriver = async (req, res) => {
  const { name, driver_id_card, phone, license_number, experience, bus_id, status } = req.body;

  if (!name || !driver_id_card || !phone || !license_number || experience === undefined) {
    return res.status(400).json({ message: 'Missing required driver details.' });
  }

  try {
    const result = await db.query(
      `INSERT INTO drivers (name, driver_id_card, phone, license_number, experience, bus_id, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        name,
        driver_id_card,
        phone,
        license_number,
        parseInt(experience),
        bus_id ? parseInt(bus_id) : null,
        status || 'Active'
      ]
    );

    // If a bus is assigned to this driver, update the bus table as well to map this driver
    const driverId = result.insertId;
    if (bus_id) {
      await db.query('UPDATE buses SET driver_id = ? WHERE id = ?', [driverId, bus_id]);
    }

    res.status(201).json({ message: 'Driver registered successfully.', driverId });
  } catch (err) {
    if (err.message.includes('UNIQUE constraint') || err.message.includes('Duplicate entry')) {
      return res.status(400).json({ message: 'Driver ID or license number already exists.' });
    }
    res.status(500).json({ message: 'Error registering driver.', error: err.message });
  }
};

// Update an existing driver
const updateDriver = async (req, res) => {
  const { id } = req.params;
  const { name, driver_id_card, phone, license_number, experience, bus_id, status } = req.body;

  try {
    // 1. Get old bus assignment
    const oldDriverRows = await db.query('SELECT bus_id FROM drivers WHERE id = ?', [id]);
    if (oldDriverRows.length === 0) {
      return res.status(404).json({ message: 'Driver not found.' });
    }
    const oldBusId = oldDriverRows[0].bus_id;

    // 2. Update driver details
    await db.query(
      `UPDATE drivers SET 
        name = COALESCE(?, name),
        driver_id_card = COALESCE(?, driver_id_card),
        phone = COALESCE(?, phone),
        license_number = COALESCE(?, license_number),
        experience = COALESCE(?, experience),
        bus_id = ?,
        status = COALESCE(?, status)
       WHERE id = ?`,
      [
        name,
        driver_id_card,
        phone,
        license_number,
        experience !== undefined ? parseInt(experience) : null,
        bus_id ? parseInt(bus_id) : null,
        status,
        id
      ]
    );

    // 3. Keep buses and drivers mapping in sync:
    // If bus assignment changed, clear old bus's driver mapping and set new bus's mapping
    const newBusId = bus_id ? parseInt(bus_id) : null;
    if (oldBusId !== newBusId) {
      if (oldBusId) {
        await db.query('UPDATE buses SET driver_id = NULL WHERE id = ?', [oldBusId]);
      }
      if (newBusId) {
        await db.query('UPDATE buses SET driver_id = ? WHERE id = ?', [id, newBusId]);
      }
    }

    res.json({ message: 'Driver details updated successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Error updating driver details.', error: err.message });
  }
};

// Delete a driver
const deleteDriver = async (req, res) => {
  const { id } = req.params;
  try {
    // Clear bus mapping first if assigned
    const driverRows = await db.query('SELECT bus_id FROM drivers WHERE id = ?', [id]);
    if (driverRows.length === 0) {
      return res.status(404).json({ message: 'Driver not found.' });
    }
    const busId = driverRows[0].bus_id;
    if (busId) {
      await db.query('UPDATE buses SET driver_id = NULL WHERE id = ?', [busId]);
    }

    await db.query('DELETE FROM drivers WHERE id = ?', [id]);
    res.json({ message: 'Driver deleted successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting driver.', error: err.message });
  }
};

module.exports = {
  getDrivers,
  getDriverById,
  createDriver,
  updateDriver,
  deleteDriver
};

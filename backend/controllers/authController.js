const db = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const loginAdmin = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required.' });
  }

  try {
    const rows = await db.query('SELECT * FROM admins WHERE email = ?', [email]);
    if (rows.length === 0) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const admin = rows[0];
    const isMatch = bcrypt.compareSync(password, admin.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = jwt.sign(
      { id: admin.id, name: admin.name, email: admin.email, role: 'admin' },
      process.env.JWT_SECRET || 'supersecret_transport_management_token_key_2026',
      { expiresIn: '24h' }
    );

    res.json({
      token,
      user: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: 'admin'
      }
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error during login.', error: err.message });
  }
};

const loginParent = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required.' });
  }

  try {
    const rows = await db.query('SELECT * FROM parents WHERE email = ?', [email]);
    if (rows.length === 0) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const parent = rows[0];
    const isMatch = bcrypt.compareSync(password, parent.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = jwt.sign(
      { id: parent.id, name: parent.name, email: parent.email, role: 'parent' },
      process.env.JWT_SECRET || 'supersecret_transport_management_token_key_2026',
      { expiresIn: '24h' }
    );

    res.json({
      token,
      user: {
        id: parent.id,
        name: parent.name,
        email: parent.email,
        role: 'parent'
      }
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error during login.', error: err.message });
  }
};

const getMe = async (req, res) => {
  try {
    const { id, role } = req.user;
    if (role === 'admin') {
      const rows = await db.query('SELECT id, name, email, created_at FROM admins WHERE id = ?', [id]);
      if (rows.length === 0) return res.status(404).json({ message: 'Admin not found.' });
      return res.json({ ...rows[0], role: 'admin' });
    } else if (role === 'parent') {
      const rows = await db.query('SELECT id, name, email, phone, address, created_at FROM parents WHERE id = ?', [id]);
      if (rows.length === 0) return res.status(404).json({ message: 'Parent not found.' });
      return res.json({ ...rows[0], role: 'parent' });
    } else {
      return res.status(400).json({ message: 'Invalid role in token.' });
    }
  } catch (err) {
    res.status(500).json({ message: 'Server error fetching profile.', error: err.message });
  }
};

module.exports = {
  loginAdmin,
  loginParent,
  getMe
};

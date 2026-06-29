const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access denied. No token provided.' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'supersecret_transport_management_token_key_2026');
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(403).json({ message: 'Invalid or expired token.' });
  }
};

const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    return res.status(403).json({ message: 'Access denied. Administrator privileges required.' });
  }
};

const parentOnly = (req, res, next) => {
  if (req.user && req.user.role === 'parent') {
    next();
  } else {
    return res.status(403).json({ message: 'Access denied. Parent privileges required.' });
  }
};

const anyRole = (req, res, next) => {
  if (req.user && (req.user.role === 'admin' || req.user.role === 'parent')) {
    next();
  } else {
    return res.status(403).json({ message: 'Access denied.' });
  }
};

module.exports = {
  verifyToken,
  adminOnly,
  parentOnly,
  anyRole
};

const express = require('express');
const router = express.Router();
const { loginAdmin, loginParent, getMe } = require('../controllers/authController');
const { verifyToken } = require('../middleware/authMiddleware');

// POST /api/auth/login/admin
router.post('/login/admin', loginAdmin);

// POST /api/auth/login/parent
router.post('/login/parent', loginParent);

// GET /api/auth/me
router.get('/me', verifyToken, getMe);

module.exports = router;

const express = require('express');
const router = express.Router();
const { exportReport } = require('../controllers/reportController');
const { verifyToken, adminOnly } = require('../middleware/authMiddleware');

router.get('/export/:type', verifyToken, adminOnly, exportReport);

module.exports = router;

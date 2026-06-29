const express = require('express');
const router = express.Router();
const { getDrivers, getDriverById, createDriver, updateDriver, deleteDriver } = require('../controllers/driverController');
const { verifyToken, adminOnly, anyRole } = require('../middleware/authMiddleware');

router.get('/', verifyToken, anyRole, getDrivers);
router.get('/:id', verifyToken, anyRole, getDriverById);
router.post('/', verifyToken, adminOnly, createDriver);
router.put('/:id', verifyToken, adminOnly, updateDriver);
router.delete('/:id', verifyToken, adminOnly, deleteDriver);

module.exports = router;

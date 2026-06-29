const express = require('express');
const router = express.Router();
const { getBuses, getBusById, createBus, updateBus, deleteBus } = require('../controllers/busController');
const { verifyToken, adminOnly, anyRole } = require('../middleware/authMiddleware');

router.get('/', verifyToken, anyRole, getBuses);
router.get('/:id', verifyToken, anyRole, getBusById);
router.post('/', verifyToken, adminOnly, createBus);
router.put('/:id', verifyToken, adminOnly, updateBus);
router.delete('/:id', verifyToken, adminOnly, deleteBus);

module.exports = router;

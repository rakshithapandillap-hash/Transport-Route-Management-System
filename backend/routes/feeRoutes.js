const express = require('express');
const router = express.Router();
const { getFees, createFeeRecord, updateFeeStatus, getFeeStats, payFee } = require('../controllers/feeController');
const { verifyToken, adminOnly, anyRole } = require('../middleware/authMiddleware');

router.get('/', verifyToken, anyRole, getFees);
router.get('/stats', verifyToken, anyRole, getFeeStats);
router.post('/', verifyToken, adminOnly, createFeeRecord);
router.put('/:id', verifyToken, anyRole, updateFeeStatus);
router.post('/:id/pay', verifyToken, anyRole, payFee);


module.exports = router;

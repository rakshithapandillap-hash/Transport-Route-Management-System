const express = require('express');
const router = express.Router();
const { getBusLocations, getBusLocationById, getStudentBusLocation, updateBusLocation, reportBusDelay } = require('../controllers/trackingController');
const { verifyToken, adminOnly, anyRole } = require('../middleware/authMiddleware');

router.get('/', verifyToken, anyRole, getBusLocations);
router.get('/bus/:busId', verifyToken, anyRole, getBusLocationById);
router.get('/student/:studentId', verifyToken, anyRole, getStudentBusLocation);
router.post('/bus/:busId', verifyToken, adminOnly, updateBusLocation);
router.post('/bus/:busId/delay', verifyToken, adminOnly, reportBusDelay);


module.exports = router;

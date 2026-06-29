const express = require('express');
const router = express.Router();
const { getNotifications, createNotification, deleteNotification } = require('../controllers/notificationController');
const { verifyToken, adminOnly, anyRole } = require('../middleware/authMiddleware');

router.get('/', verifyToken, anyRole, getNotifications);
router.post('/', verifyToken, adminOnly, createNotification);
router.delete('/:id', verifyToken, adminOnly, deleteNotification);

module.exports = router;

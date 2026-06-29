const express = require('express');
const router = express.Router();
const { 
  getRoutes, getRouteById, createRoute, updateRoute, deleteRoute,
  getPickupPoints, createPickupPoint, updatePickupPoint, deletePickupPoint,
  getRouteRecommendations
} = require('../controllers/routeController');
const { verifyToken, adminOnly, anyRole } = require('../middleware/authMiddleware');

// Route management
router.get('/', verifyToken, anyRole, getRoutes);
router.get('/optimization/recommendations', verifyToken, adminOnly, getRouteRecommendations);
router.get('/:id', verifyToken, anyRole, getRouteById);

router.post('/', verifyToken, adminOnly, createRoute);
router.put('/:id', verifyToken, adminOnly, updateRoute);
router.delete('/:id', verifyToken, adminOnly, deleteRoute);

// Pickup points management
router.get('/pickup/points', verifyToken, anyRole, getPickupPoints);
router.post('/pickup/points', verifyToken, adminOnly, createPickupPoint);
router.put('/pickup/points/:id', verifyToken, adminOnly, updatePickupPoint);
router.delete('/pickup/points/:id', verifyToken, adminOnly, deletePickupPoint);

module.exports = router;

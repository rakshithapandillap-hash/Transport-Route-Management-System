const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const db = require('./config/db');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Import Routers
const authRoutes = require('./routes/authRoutes');
const studentRoutes = require('./routes/studentRoutes');
const driverRoutes = require('./routes/driverRoutes');
const busRoutes = require('./routes/busRoutes');
const routeRoutes = require('./routes/routeRoutes');
const feeRoutes = require('./routes/feeRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const trackingRoutes = require('./routes/trackingRoutes');
const reportRoutes = require('./routes/reportRoutes');

// Import Middleware & Controllers for inline routes
const { verifyToken, adminOnly } = require('./middleware/authMiddleware');
const { startLocationSimulation } = require('./controllers/trackingController');

// Mount Entity Routers
app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/drivers', driverRoutes);
app.use('/api/buses', busRoutes);
app.use('/api/routes', routeRoutes);
app.use('/api/fees', feeRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/tracking', trackingRoutes);
app.use('/api/reports', reportRoutes);

// Consolidated Dashboard Stats Endpoint
app.get('/api/dashboard/stats', verifyToken, adminOnly, async (req, res) => {
  try {
    const students = await db.query('SELECT COUNT(*) AS count FROM students');
    const drivers = await db.query('SELECT COUNT(*) AS count FROM drivers');
    const buses = await db.query('SELECT COUNT(*) AS count FROM buses');
    const routes = await db.query('SELECT COUNT(*) AS count FROM routes');
    const pickups = await db.query('SELECT COUNT(*) AS count FROM pickup_points');
    const activeBuses = await db.query("SELECT COUNT(*) AS count FROM buses WHERE status = 'Active'");
    
    const feeCollected = await db.query("SELECT SUM(amount) AS total FROM fees WHERE status = 'Paid'");
    const feePending = await db.query("SELECT SUM(amount) AS total FROM fees WHERE status = 'Pending' OR status = 'Overdue'");
    
    // Graph 1: Students Per Route
    const studentsPerRoute = await db.query(`
      SELECT r.route_name, r.route_number, COUNT(s.id) AS student_count
      FROM routes r
      LEFT JOIN students s ON s.route_id = r.id
      GROUP BY r.id
    `);

    // Graph 2: Bus Utilization (Students assigned to Bus vs Capacity)
    const busUtilization = await db.query(`
      SELECT b.bus_number, b.capacity, COUNT(s.id) AS student_count
      FROM buses b
      LEFT JOIN students s ON s.bus_id = b.id
      GROUP BY b.id
    `);

    // Recent Activities (latest 5 notifications/logs)
    const recentActivities = await db.query(`
      SELECT * FROM notifications 
      ORDER BY id DESC LIMIT 5
    `);

    res.json({
      cards: {
        totalStudents: students[0].count,
        totalDrivers: drivers[0].count,
        totalBuses: buses[0].count,
        totalRoutes: routes[0].count,
        totalPickups: pickups[0].count,
        activeBuses: activeBuses[0].count,
        feesCollected: feeCollected[0].total || 0,
        pendingFees: feePending[0].total || 0
      },
      charts: {
        studentsPerRoute,
        busUtilization
      },
      recentActivities
    });
  } catch (err) {
    res.status(500).json({ message: 'Error compiling dashboard statistics.', error: err.message });
  }
});

// Serve static assets in production
if (process.env.NODE_ENV === 'production') {
  const fs = require('fs');
  const distPath = path.join(__dirname, '../frontend/dist');
  const indexHtmlPath = path.join(distPath, 'index.html');
  
  if (fs.existsSync(distPath)) {
    app.use(express.static(distPath));
  }
  
  app.get('*', (req, res) => {
    if (!req.path.startsWith('/api') && fs.existsSync(indexHtmlPath)) {
      res.sendFile(indexHtmlPath);
    } else {
      res.send('Transport Route Management System API server is active.');
    }
  });
} else {
  // Root route
  app.get('/', (req, res) => {
    res.send('Transport Route Management System API server is active.');
  });
}

// Initialize Express Listening
app.listen(PORT, () => {
  console.log(`========================================`);
  console.log(`Server is running in environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`REST APIs active at http://localhost:${PORT}`);
  console.log(`========================================`);
  
  // Launch GPS Coordinates simulation thread
  startLocationSimulation();
});

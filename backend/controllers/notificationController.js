const db = require('../config/db');

// Get notifications based on the user's role and ID
const getNotifications = async (req, res) => {
  const { id, role } = req.user;
  try {
    let queryStr = '';
    let params = [];

    if (role === 'admin') {
      // Admins see notifications intended for Admins and All
      queryStr = `
        SELECT * FROM notifications 
        WHERE target_role IN ('Admin', 'All') 
        ORDER BY id DESC LIMIT 50
      `;
    } else if (role === 'parent') {
      // Parents see notifications intended for All, or specifically for their Parent ID
      queryStr = `
        SELECT * FROM notifications 
        WHERE target_role = 'All' 
           OR (target_role = 'Parent' AND (target_id IS NULL OR target_id = ?)) 
        ORDER BY id DESC LIMIT 50
      `;
      params.push(id);
    } else {
      queryStr = "SELECT * FROM notifications WHERE target_role = 'All' ORDER BY id DESC LIMIT 50";
    }

    const notifications = await db.query(queryStr, params);
    res.json(notifications);
  } catch (err) {
    res.status(500).json({ message: 'Error retrieving notifications.', error: err.message });
  }
};

// Create and broadcast a new notification
const createNotification = async (req, res) => {
  const { type, message, target_role, target_id } = req.body;

  if (!type || !message) {
    return res.status(400).json({ message: 'Notification type and message content are required.' });
  }

  try {
    const result = await db.query(
      'INSERT INTO notifications (type, message, target_role, target_id) VALUES (?, ?, ?, ?)',
      [type, message, target_role || 'All', target_id || null]
    );

    // --- FUTURE SMS INTEGRATION PREPARATION LOG ---
    // Simulate SMS dispatch payload layout
    console.log('--- SMS DISPATCH SIMULATION ---');
    console.log('Sending alert to SMS Gateway Queue:');
    console.log(`Target Group: ${target_role || 'All'} | Target Recipient ID: ${target_id || 'All Parents'}`);
    console.log(`SMS Body: "${message}"`);
    console.log('Payload structure prepared for Twilio/SNS API Dispatch.');
    console.log('--------------------------------');

    res.status(201).json({ 
      message: 'Notification posted and SMS dispatch simulated successfully.', 
      notificationId: result.insertId 
    });
  } catch (err) {
    res.status(500).json({ message: 'Error creating notification.', error: err.message });
  }
};

// Delete a notification
const deleteNotification = async (req, res) => {
  const { id } = req.params;
  try {
    const rows = await db.query('SELECT id FROM notifications WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Notification not found.' });
    }

    await db.query('DELETE FROM notifications WHERE id = ?', [id]);
    res.json({ message: 'Notification deleted successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting notification.', error: err.message });
  }
};

module.exports = {
  getNotifications,
  createNotification,
  deleteNotification
};

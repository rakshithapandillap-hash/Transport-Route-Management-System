const db = require('../config/db');

// Get all fee records with student and parent details
const getFees = async (req, res) => {
  const { status, student_id } = req.query;
  try {
    let queryStr = `
      SELECT f.*, 
             s.name AS student_name, s.student_id_card, s.class_name,
             p.name AS parent_name, p.email AS parent_email
      FROM fees f
      LEFT JOIN students s ON f.student_id = s.id
      LEFT JOIN parents p ON s.parent_id = p.id
    `;
    let params = [];
    let clauses = [];

    if (status) {
      clauses.push('f.status = ?');
      params.push(status);
    }
    if (student_id) {
      clauses.push('f.student_id = ?');
      params.push(parseInt(student_id));
    }

    if (clauses.length > 0) {
      queryStr += ' WHERE ' + clauses.join(' AND ');
    }

    queryStr += ' ORDER BY f.id DESC';

    const fees = await db.query(queryStr, params);
    res.json(fees);
  } catch (err) {
    res.status(500).json({ message: 'Error retrieving fee records.', error: err.message });
  }
};

// Add a new fee record manually
const createFeeRecord = async (req, res) => {
  const { student_id, amount, status, due_date, remarks } = req.body;

  if (!student_id || !amount || !due_date) {
    return res.status(400).json({ message: 'Student ID, amount, and due date are required.' });
  }

  try {
    const result = await db.query(
      `INSERT INTO fees (student_id, amount, status, due_date, paid_date, remarks) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        parseInt(student_id),
        parseFloat(amount),
        status || 'Pending',
        due_date,
        status === 'Paid' ? new Date().toISOString().split('T')[0] : null,
        remarks || ''
      ]
    );

    // If overdue status is inserted, we can auto-send a notification
    if (status === 'Overdue' || status === 'Pending') {
      const studentRows = await db.query('SELECT name, parent_id FROM students WHERE id = ?', [student_id]);
      if (studentRows.length > 0) {
        const student = studentRows[0];
        await db.query(
          'INSERT INTO notifications (type, message, target_role, target_id) VALUES (?, ?, ?, ?)',
          [
            'Fee Due', 
            `Transport fee payment of INR ${amount} for student ${student.name} is due by ${due_date}.`, 
            'Parent', 
            student.parent_id
          ]
        );
      }
    }

    res.status(201).json({ message: 'Fee record created successfully.', feeId: result.insertId });
  } catch (err) {
    res.status(500).json({ message: 'Error creating fee record.', error: err.message });
  }
};

// Update fee status (e.g. paying the fee)
const updateFeeStatus = async (req, res) => {
  const { id } = req.params;
  const { status, remarks } = req.body;

  if (!status) {
    return res.status(400).json({ message: 'Status is required.' });
  }

  try {
    const feeRows = await db.query('SELECT * FROM fees WHERE id = ?', [id]);
    if (feeRows.length === 0) {
      return res.status(404).json({ message: 'Fee record not found.' });
    }

    const paidDate = status === 'Paid' ? new Date().toISOString().split('T')[0] : null;

    await db.query(
      `UPDATE fees SET 
        status = ?, 
        paid_date = ?, 
        remarks = COALESCE(?, remarks) 
       WHERE id = ?`,
      [status, paidDate, remarks, id]
    );

    res.json({ message: 'Fee status updated successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Error updating fee status.', error: err.message });
  }
};

// Retrieve aggregated financial statistics for charts/dashboard
const getFeeStats = async (req, res) => {
  try {
    const stats = await db.query(`
      SELECT 
        SUM(CASE WHEN status = 'Paid' THEN amount ELSE 0 END) AS total_collected,
        SUM(CASE WHEN status = 'Pending' THEN amount ELSE 0 END) AS total_pending,
        SUM(CASE WHEN status = 'Overdue' THEN amount ELSE 0 END) AS total_overdue
      FROM fees
    `);

    // Yield counts per status
    const counts = await db.query(`
      SELECT status, COUNT(*) as count 
      FROM fees 
      GROUP BY status
    `);

    res.json({
      summary: stats[0] || { total_collected: 0, total_pending: 0, total_overdue: 0 },
      counts
    });
  } catch (err) {
    res.status(500).json({ message: 'Error compiling fee statistics.', error: err.message });
  }
};

const payFee = async (req, res) => {
  const { id } = req.params;
  const { cardHolder } = req.body;

  try {
    const feeRows = await db.query(`
      SELECT f.*, s.name AS student_name, s.parent_id
      FROM fees f
      JOIN students s ON f.student_id = s.id
      WHERE f.id = ?
    `, [id]);

    if (feeRows.length === 0) {
      return res.status(404).json({ message: 'Fee record not found.' });
    }

    const fee = feeRows[0];
    const paidDate = new Date().toISOString().split('T')[0];

    await db.query(
      `UPDATE fees SET 
        status = 'Paid', 
        paid_date = ?, 
        remarks = ? 
       WHERE id = ?`,
      [paidDate, `Paid online via card. Cardholder: ${cardHolder || 'N/A'}.`, id]
    );

    // Insert payment success notification
    await db.query(
      'INSERT INTO notifications (type, message, target_role, target_id) VALUES (?, ?, ?, ?)',
      [
        'General', 
        `Payment of INR ${fee.amount} received for student ${fee.student_name}. Receipt Reference: TXN-${id}-${Date.now().toString().slice(-4)}.`, 
        'Parent', 
        fee.parent_id
      ]
    );

    res.json({ 
      message: 'Payment completed successfully.', 
      receipt: {
        transactionId: `TXN-${id}-${Date.now().toString().slice(-4)}`,
        amount: fee.amount,
        studentName: fee.student_name,
        paidDate: paidDate,
        status: 'Paid',
        cardHolder: cardHolder || 'N/A'
      } 
    });
  } catch (err) {
    res.status(500).json({ message: 'Error processing mock payment.', error: err.message });
  }
};

module.exports = {
  getFees,
  createFeeRecord,
  updateFeeStatus,
  getFeeStats,
  payFee
};

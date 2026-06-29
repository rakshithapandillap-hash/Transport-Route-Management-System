const db = require('../config/db');
const bcrypt = require('bcryptjs');

const getStudents = async (req, res) => {
  try {
    let queryStr = `
      SELECT s.*, 
             p.name AS parent_name, p.email AS parent_email, p.phone AS parent_phone,
             r.route_name, r.route_number,
             b.bus_number,
             pt.name AS pickup_point_name
      FROM students s
      LEFT JOIN parents p ON s.parent_id = p.id
      LEFT JOIN routes r ON s.route_id = r.id
      LEFT JOIN buses b ON s.bus_id = b.id
      LEFT JOIN pickup_points pt ON s.pickup_point_id = pt.id
    `;
    const params = [];
    if (req.user && req.user.role === 'parent') {
      queryStr += ' WHERE s.parent_id = ?';
      params.push(req.user.id);
    }
    queryStr += ' ORDER BY s.id DESC';

    const students = await db.query(queryStr, params);
    res.json(students);
  } catch (err) {
    res.status(500).json({ message: 'Error retrieving students.', error: err.message });
  }
};

// Get a single student by ID
const getStudentById = async (req, res) => {
  const { id } = req.params;
  try {
    const rows = await db.query(`
      SELECT s.*, 
             p.name AS parent_name, p.email AS parent_email, p.phone AS parent_phone,
             r.route_name, r.route_number,
             b.bus_number,
             pt.name AS pickup_point_name
      FROM students s
      LEFT JOIN parents p ON s.parent_id = p.id
      LEFT JOIN routes r ON s.route_id = r.id
      LEFT JOIN buses b ON s.bus_id = b.id
      LEFT JOIN pickup_points pt ON s.pickup_point_id = pt.id
      WHERE s.id = ?
    `, [id]);
    
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Student not found.' });
    }
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Error retrieving student profile.', error: err.message });
  }
};

// Create a new student (with parent look-up/creation)
const createStudent = async (req, res) => {
  const {
    student_id_card,
    name,
    class_name,
    phone,
    parent_name,
    parent_email,
    parent_phone,
    address,
    route_id,
    bus_id,
    pickup_point_id
  } = req.body;

  if (!student_id_card || !name || !class_name || !parent_email || !parent_name) {
    return res.status(400).json({ message: 'Missing required student/parent details.' });
  }

  try {
    // 1. Locate or create parent
    let parentId;
    const parentRows = await db.query('SELECT id FROM parents WHERE email = ?', [parent_email]);
    
    if (parentRows.length > 0) {
      parentId = parentRows[0].id;
    } else {
      const defaultPasswordHash = bcrypt.hashSync('parent123', 10);
      const newParent = await db.query(
        'INSERT INTO parents (name, email, password, phone, address) VALUES (?, ?, ?, ?, ?)',
        [parent_name, parent_email, defaultPasswordHash, parent_phone || '', address || '']
      );
      parentId = newParent.insertId;
    }

    // 2. Insert Student
    const result = await db.query(
      `INSERT INTO students (student_id_card, name, class_name, phone, parent_id, address, route_id, bus_id, pickup_point_id) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        student_id_card,
        name,
        class_name,
        phone || '',
        parentId,
        address || '',
        route_id ? parseInt(route_id) : null,
        bus_id ? parseInt(bus_id) : null,
        pickup_point_id ? parseInt(pickup_point_id) : null
      ]
    );

    // 3. Automatically initialize an empty fee entry for new students
    const studentId = result.insertId;
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 30);
    const dueDateString = dueDate.toISOString().split('T')[0];

    await db.query(
      `INSERT INTO fees (student_id, amount, status, due_date, remarks) 
       VALUES (?, 15000.00, 'Pending', ?, 'Term 1 Transport Fee')`,
      [studentId, dueDateString]
    );

    res.status(201).json({ message: 'Student created successfully.', studentId });
  } catch (err) {
    if (err.message.includes('UNIQUE constraint') || err.message.includes('Duplicate entry')) {
      return res.status(400).json({ message: 'Student ID card or parent email already exists.' });
    }
    res.status(500).json({ message: 'Error creating student.', error: err.message });
  }
};

// Update an existing student
const updateStudent = async (req, res) => {
  const { id } = req.params;
  const {
    student_id_card,
    name,
    class_name,
    phone,
    parent_name,
    parent_email,
    parent_phone,
    address,
    route_id,
    bus_id,
    pickup_point_id
  } = req.body;

  try {
    // 1. Get student's current parent ID
    const studentRows = await db.query('SELECT parent_id FROM students WHERE id = ?', [id]);
    if (studentRows.length === 0) {
      return res.status(404).json({ message: 'Student not found.' });
    }
    const parentId = studentRows[0].parent_id;

    // 2. Update parent details
    if (parent_name || parent_email || parent_phone) {
      await db.query(
        `UPDATE parents SET name = COALESCE(?, name), email = COALESCE(?, email), phone = COALESCE(?, phone), address = COALESCE(?, address) 
         WHERE id = ?`,
        [parent_name, parent_email, parent_phone, address, parentId]
      );
    }

    // 3. Update student details
    await db.query(
      `UPDATE students SET 
        student_id_card = COALESCE(?, student_id_card),
        name = COALESCE(?, name),
        class_name = COALESCE(?, class_name),
        phone = COALESCE(?, phone),
        address = COALESCE(?, address),
        route_id = ?,
        bus_id = ?,
        pickup_point_id = ?
       WHERE id = ?`,
      [
        student_id_card,
        name,
        class_name,
        phone,
        address,
        route_id ? parseInt(route_id) : null,
        bus_id ? parseInt(bus_id) : null,
        pickup_point_id ? parseInt(pickup_point_id) : null,
        id
      ]
    );

    res.json({ message: 'Student details updated successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Error updating student.', error: err.message });
  }
};

// Delete a student
const deleteStudent = async (req, res) => {
  const { id } = req.params;
  try {
    const studentRows = await db.query('SELECT parent_id FROM students WHERE id = ?', [id]);
    if (studentRows.length === 0) {
      return res.status(404).json({ message: 'Student not found.' });
    }
    
    // Note: Due to cascading deletes, student details, fees, and notifications will be managed.
    // Let's delete the student
    await db.query('DELETE FROM students WHERE id = ?', [id]);
    
    res.json({ message: 'Student deleted successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting student.', error: err.message });
  }
};

module.exports = {
  getStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent
};

const express = require('express');
const router = express.Router();
const { getStudents, getStudentById, createStudent, updateStudent, deleteStudent } = require('../controllers/studentController');
const { verifyToken, adminOnly, anyRole } = require('../middleware/authMiddleware');

router.get('/', verifyToken, anyRole, getStudents);
router.get('/:id', verifyToken, anyRole, getStudentById);
router.post('/', verifyToken, adminOnly, createStudent);
router.put('/:id', verifyToken, adminOnly, updateStudent);
router.delete('/:id', verifyToken, adminOnly, deleteStudent);

module.exports = router;

const express = require('express');
const router = express.Router();
const { 
  getTargetExams, 
  getTargetExamById, 
  createTargetExam, 
  updateTargetExam, 
  deleteTargetExam 
} = require('../controllers/targetExamController');
const { auth, adminAuth } = require('../middlewares/auth');

// Public routes
router.get('/', getTargetExams);
router.get('/:id', getTargetExamById);

// Admin routes
router.post('/', adminAuth, createTargetExam);
router.put('/:id', adminAuth, updateTargetExam);
router.delete('/:id', adminAuth, deleteTargetExam);

module.exports = router;
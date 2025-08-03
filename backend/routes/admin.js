const express = require('express');
const router = express.Router();
const { 
  getUsers, 
  updateUser, 
  deleteUser, 
  getPayments, 
  getAdminStats, 
  getTestStats,
  getQuestions,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  bulkUploadQuestions,
  getTests,
  createTest,
  createBulkTests,
  updateTest,
  deleteTest
} = require('../controllers/adminController');
const { adminAuth } = require('../middlewares/auth');

// All routes require admin authentication
router.use(adminAuth);

// User management
router.get('/users', getUsers);
router.put('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);

// Test management
router.get('/tests', getTests);
router.post('/tests', createTest);
router.post('/tests/bulk', createBulkTests);
router.put('/tests/:id', updateTest);
router.delete('/tests/:id', deleteTest);

// Payment management
router.get('/payments', getPayments);

// Question management
router.get('/questions', getQuestions);
router.post('/questions', createQuestion);
router.put('/questions/:id', updateQuestion);
router.delete('/questions/:id', deleteQuestion);
router.post('/questions/bulk', bulkUploadQuestions);

// Statistics
router.get('/stats', getAdminStats);
router.get('/tests/:id/stats', getTestStats);

module.exports = router; 
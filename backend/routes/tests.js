const express = require('express');
const router = express.Router();
const { getTests, getTestById, createTest, updateTest, deleteTest, getTestFilters, getTestQuestions } = require('../controllers/testController');
const { auth, adminAuth } = require('../middlewares/auth');

// Public routes
router.get('/', getTests);
router.get('/filters', getTestFilters);
router.get('/:id', getTestById);
router.get('/:id/questions', getTestQuestions);

// Admin routes
router.post('/', adminAuth, createTest);
router.put('/:id', adminAuth, updateTest);
router.delete('/:id', adminAuth, deleteTest);

module.exports = router; 
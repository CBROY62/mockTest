const express = require('express');
const router = express.Router();
const { createAttempt, submitAttempt, getAttemptsByUser, getAttemptById } = require('../controllers/attemptController');
const { auth } = require('../middlewares/auth');

// All routes are protected
router.use(auth);

router.post('/', createAttempt);
router.post('/:id/submit', submitAttempt);
router.get('/user', getAttemptsByUser);
router.get('/:id', getAttemptById);

module.exports = router; 
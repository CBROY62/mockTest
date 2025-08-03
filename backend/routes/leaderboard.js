const express = require('express');
const router = express.Router();
const { getLeaderboardByTest, getUserRank } = require('../controllers/leaderboardController');
const { auth } = require('../middlewares/auth');

// Public routes
router.get('/:testId', getLeaderboardByTest);

// Protected routes
router.get('/:testId/rank', auth, getUserRank);

module.exports = router; 
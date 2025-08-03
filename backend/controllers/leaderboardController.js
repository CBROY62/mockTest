const Leaderboard = require('../models/Leaderboard');
const Test = require('../models/Test');

// @desc    Get leaderboard by test
// @route   GET /api/leaderboard/:testId
// @access  Public
const getLeaderboardByTest = async (req, res) => {
  try {
    const { testId } = req.params;
    const { period = 'all' } = req.query;

    // Check if test exists
    const test = await Test.findById(testId);
    if (!test) {
      return res.status(404).json({ message: 'Test not found' });
    }

    let dateFilter = {};
    
    // Apply period filter
    if (period === 'daily') {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      dateFilter = { date: { $gte: today } };
    } else if (period === 'weekly') {
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      dateFilter = { date: { $gte: weekAgo } };
    }

    const leaderboard = await Leaderboard.find({
      test: testId,
      ...dateFilter
    })
      .populate('user', 'name photo')
      .sort({ score: -1, timeTaken: 1 })
      .limit(50);

    // Add rank to each entry
    const leaderboardWithRank = leaderboard.map((entry, index) => ({
      ...entry.toObject(),
      rank: index + 1
    }));

    res.json(leaderboardWithRank);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get user's rank in leaderboard
// @route   GET /api/leaderboard/:testId/rank
// @access  Private
const getUserRank = async (req, res) => {
  try {
    const { testId } = req.params;
    const userId = req.user._id;

    const userEntry = await Leaderboard.findOne({ test: testId, user: userId });
    
    if (!userEntry) {
      return res.status(404).json({ message: 'No attempt found for this test' });
    }

    // Get rank by counting entries with higher scores
    const rank = await Leaderboard.countDocuments({
      test: testId,
      score: { $gt: userEntry.score }
    });

    res.json({ rank: rank + 1, score: userEntry.score });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getLeaderboardByTest,
  getUserRank
}; 
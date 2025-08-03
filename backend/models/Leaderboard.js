const mongoose = require('mongoose');

const leaderboardSchema = new mongoose.Schema({
  test: { type: mongoose.Schema.Types.ObjectId, ref: 'Test', required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  score: { type: Number, required: true },
  timeTaken: { type: Number }, // in seconds
  date: { type: Date, default: Date.now },
}, { timestamps: true });

leaderboardSchema.index({ test: 1, score: -1 });

module.exports = mongoose.model('Leaderboard', leaderboardSchema); 
const mongoose = require('mongoose');

const answerSchema = new mongoose.Schema({
  question: { type: mongoose.Schema.Types.ObjectId, ref: 'Question' },
  selectedOption: { type: Number },
  isCorrect: { type: Boolean },
}, { _id: false });

const attemptSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  test: { type: mongoose.Schema.Types.ObjectId, ref: 'Test', required: true },
  answers: [answerSchema],
  score: { type: Number, default: 0 },
  accuracy: { type: Number, default: 0 },
  rank: { type: Number },
  timeTaken: { type: Number }, // in seconds
}, { timestamps: true });

module.exports = mongoose.model('Attempt', attemptSchema); 
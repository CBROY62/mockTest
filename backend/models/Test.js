const mongoose = require('mongoose');

const testSchema = new mongoose.Schema({
  title: { type: String, required: true },
  subject: { type: String, required: true },
  examType: { type: String, required: true },
  duration: { type: Number, required: true }, // in minutes
  type: { type: String, enum: ['Free', 'Paid'], default: 'Free' },
  level: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
  price: { type: Number, default: 0 },
  questions: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Question' }],
  targetExam: { type: mongoose.Schema.Types.ObjectId, ref: 'TargetExam' },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Test', testSchema);
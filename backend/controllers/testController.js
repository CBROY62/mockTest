const Test = require('../models/Test');
const Question = require('../models/Question');

// @desc    Get all tests with filters
// @route   GET /api/tests
// @access  Public
const getTests = async (req, res) => {
  try {
    const { examType, subject, level, type, duration, targetExam } = req.query;
    
    const filter = { isActive: true };
    
    if (examType) filter.examType = examType;
    if (subject) filter.subject = subject;
    if (level) filter.level = level;
    if (type) filter.type = type;
    if (duration) filter.duration = { $lte: parseInt(duration) };
    if (targetExam) filter.targetExam = targetExam;

    const tests = await Test.find(filter)
      .populate('questions', 'questionText options')
      .populate('targetExam', 'name')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: tests });
  } catch (error) {
    console.error('Error getting tests:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get test by ID
// @route   GET /api/tests/:id
// @access  Public
const getTestById = async (req, res) => {
  try {
    console.log('Getting test by ID:', req.params.id);
    
    const test = await Test.findById(req.params.id)
      .populate('questions', 'questionText options correctOption explanation')
      .populate('targetExam', 'name');

    console.log('Found test:', test);

    if (!test) {
      return res.status(404).json({ message: 'Test not found' });
    }

    res.json({ success: true, data: test });
  } catch (error) {
    console.error('Error getting test by ID:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Create new test
// @route   POST /api/tests
// @access  Private (Admin)
const createTest = async (req, res) => {
  try {
    const { title, subject, examType, duration, type, level, price, questions, targetExam } = req.body;

    const test = await Test.create({
      title,
      subject,
      examType,
      duration,
      type,
      level,
      price: type === 'Paid' ? price : 0,
      questions: questions || [],
      targetExam
    });

    res.status(201).json({ success: true, data: test });
  } catch (error) {
    console.error('Error creating test:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update test
// @route   PUT /api/tests/:id
// @access  Private (Admin)
const updateTest = async (req, res) => {
  try {
    const test = await Test.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!test) {
      return res.status(404).json({ message: 'Test not found' });
    }

    res.json({ success: true, data: test });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Delete test
// @route   DELETE /api/tests/:id
// @access  Private (Admin)
const deleteTest = async (req, res) => {
  try {
    const test = await Test.findByIdAndDelete(req.params.id);

    if (!test) {
      return res.status(404).json({ message: 'Test not found' });
    }

    res.json({ message: 'Test deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get test questions
// @route   GET /api/tests/:id/questions
// @access  Public
const getTestQuestions = async (req, res) => {
  try {
    console.log('Getting questions for test ID:', req.params.id);
    
    const test = await Test.findById(req.params.id).populate('questions');
    
    console.log('Found test with questions:', test);

    if (!test) {
      return res.status(404).json({ message: 'Test not found' });
    }

    res.json({ success: true, data: test.questions });
  } catch (error) {
    console.error('Error getting test questions:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get test filters
// @route   GET /api/tests/filters
// @access  Public
const getTestFilters = async (req, res) => {
  try {
    const examTypes = await Test.distinct('examType');
    const subjects = await Test.distinct('subject');
    const levels = await Test.distinct('level');
    const types = await Test.distinct('type');
    
    // Get target exams from the TargetExam model
    const TargetExam = require('../models/TargetExam');
    const targetExams = await TargetExam.find({ isActive: true }).select('_id name');

    res.json({
      success: true,
      data: {
        examTypes,
        subjects,
        levels,
        types,
        targetExams
      }
    });
  } catch (error) {
    console.error('Error getting test filters:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getTests,
  getTestById,
  createTest,
  updateTest,
  deleteTest,
  getTestFilters,
  getTestQuestions
};
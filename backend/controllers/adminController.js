const User = require('../models/User');
const Test = require('../models/Test');
const Question = require('../models/Question');
const Attempt = require('../models/Attempt');
const Payment = require('../models/Payment');

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private (Admin)
const getUsers = async (req, res) => {
  try {
    const users = await User.find({})
      .select('-otp -otpExpires -password')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: users
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
};

// @desc    Update user
// @route   PUT /api/admin/users/:id
// @access  Private (Admin)
const updateUser = async (req, res) => {
  try {
    const { name, email, targetExam, role, isBlocked } = req.body;

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { name, email, targetExam, role, isBlocked },
      { new: true }
    ).select('-otp -otpExpires -password');

    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
    }

    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
};

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Private (Admin)
const deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);

    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
    }

    // Also delete user's attempts and payments
    await Attempt.deleteMany({ user: req.params.id });
    await Payment.deleteMany({ user: req.params.id });

    res.json({ 
      success: true, 
      message: 'User deleted successfully' 
    });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
};

// @desc    Get payment history
// @route   GET /api/admin/payments
// @access  Private (Admin)
const getPayments = async (req, res) => {
  try {
    const { status, startDate, endDate } = req.query;
    
    const filter = {};
    if (status) filter.status = status;
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }

    const payments = await Payment.find(filter)
      .populate('user', 'name mobile')
      .populate('test', 'title subject')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: payments
    });
  } catch (error) {
    console.error('Error fetching payments:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
};

// @desc    Get admin dashboard stats
// @route   GET /api/admin/stats
// @access  Private (Admin)
const getAdminStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalTests = await Test.countDocuments();
    const totalAttempts = await Attempt.countDocuments();
    const totalPayments = await Payment.countDocuments();
    
    const recentUsers = await User.countDocuments({
      createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
    });
    
    const recentAttempts = await Attempt.countDocuments({
      createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
    });

    const totalRevenue = await Payment.aggregate([
      { $match: { status: 'paid' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    const averageScore = await Attempt.aggregate([
      { $group: { _id: null, average: { $avg: '$score' } } }
    ]);

    res.json({
      success: true,
      data: {
        totalUsers,
        totalTests,
        totalAttempts,
        totalPayments,
        recentUsers,
        recentAttempts,
        totalRevenue: totalRevenue[0]?.total || 0,
        averageScore: Math.round(averageScore[0]?.average || 0)
      }
    });
  } catch (error) {
    console.error('Error fetching admin stats:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
};

// @desc    Get test statistics
// @route   GET /api/admin/tests/:id/stats
// @access  Private (Admin)
const getTestStats = async (req, res) => {
  try {
    const testId = req.params.id;
    
    const attempts = await Attempt.find({ test: testId });
    const totalAttempts = attempts.length;
    
    if (totalAttempts === 0) {
      return res.json({
        success: true,
        data: {
          totalAttempts: 0,
          averageScore: 0,
          highestScore: 0,
          lowestScore: 0,
          completionRate: 0
        }
      });
    }

    const scores = attempts.map(a => a.score);
    const averageScore = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
    const highestScore = Math.max(...scores);
    const lowestScore = Math.min(...scores);

    // Get test details
    const test = await Test.findById(testId);
    const totalQuestions = test ? test.questions.length : 0;

    res.json({
      success: true,
      data: {
        totalAttempts,
        averageScore,
        highestScore,
        lowestScore,
        totalQuestions,
        completionRate: Math.round((totalAttempts / (totalUsers || 1)) * 100)
      }
    });
  } catch (error) {
    console.error('Error fetching test stats:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
};

// @desc    Get all questions
// @route   GET /api/admin/questions
// @access  Private (Admin)
const getQuestions = async (req, res) => {
  try {
    const questions = await Question.find({})
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: questions
    });
  } catch (error) {
    console.error('Error fetching questions:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
};

// @desc    Create question
// @route   POST /api/admin/questions
// @access  Private (Admin)
const createQuestion = async (req, res) => {
  try {
    const { questionText, options, correctOption, explanation, subject, level } = req.body;

    const question = new Question({
      questionText,
      options,
      correctOption,
      explanation,
      subject,
      level
    });

    await question.save();

    res.status(201).json({
      success: true,
      data: question
    });
  } catch (error) {
    console.error('Error creating question:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
};

// @desc    Update question
// @route   PUT /api/admin/questions/:id
// @access  Private (Admin)
const updateQuestion = async (req, res) => {
  try {
    const { questionText, options, correctOption, explanation, subject, level } = req.body;

    const question = await Question.findByIdAndUpdate(
      req.params.id,
      { questionText, options, correctOption, explanation, subject, level },
      { new: true }
    );

    if (!question) {
      return res.status(404).json({ 
        success: false, 
        message: 'Question not found' 
      });
    }

    res.json({
      success: true,
      data: question
    });
  } catch (error) {
    console.error('Error updating question:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
};

// @desc    Delete question
// @route   DELETE /api/admin/questions/:id
// @access  Private (Admin)
const deleteQuestion = async (req, res) => {
  try {
    const question = await Question.findByIdAndDelete(req.params.id);

    if (!question) {
      return res.status(404).json({ 
        success: false, 
        message: 'Question not found' 
      });
    }

    // Remove question from tests that use it
    await Test.updateMany(
      { questions: req.params.id },
      { $pull: { questions: req.params.id } }
    );

    res.json({ 
      success: true, 
      message: 'Question deleted successfully' 
    });
  } catch (error) {
    console.error('Error deleting question:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
};

// @desc    Bulk upload questions
// @route   POST /api/admin/questions/bulk
// @access  Private (Admin)
const bulkUploadQuestions = async (req, res) => {
  try {
    const { questions } = req.body;

    if (!Array.isArray(questions) || questions.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Questions array is required'
      });
    }

    // Validate each question
    for (const question of questions) {
      if (!question.questionText || !question.options || !question.correctOption) {
        return res.status(400).json({
          success: false,
          message: 'Each question must have questionText, options, and correctOption'
        });
      }
    }

    const createdQuestions = await Question.insertMany(questions);

    res.status(201).json({
      success: true,
      data: createdQuestions,
      message: `${createdQuestions.length} questions created successfully`
    });
  } catch (error) {
    console.error('Error bulk uploading questions:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
};

// @desc    Get all tests for admin
// @route   GET /api/admin/tests
// @access  Private (Admin)
const getTests = async (req, res) => {
  try {
    const tests = await Test.find({})
      .populate('questions')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: tests
    });
  } catch (error) {
    console.error('Error fetching tests:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
};

// @desc    Create new test
// @route   POST /api/admin/tests
// @access  Private (Admin)
const createTest = async (req, res) => {
  try {
    const { title, subject, examType, duration, type, level, price, questions, targetExam, isActive } = req.body;

    const test = await Test.create({
      title,
      subject,
      examType,
      duration,
      type,
      level,
      price: type === 'Paid' ? price : 0,
      questions: questions || [],
      targetExam,
      isActive: isActive !== undefined ? isActive : true
    });

    res.status(201).json({
      success: true,
      data: test
    });
  } catch (error) {
    console.error('Error creating test:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
};

// @desc    Create multiple tests in bulk
// @route   POST /api/admin/tests/bulk
// @access  Private (Admin)
const createBulkTests = async (req, res) => {
  try {
    const { tests } = req.body;

    if (!Array.isArray(tests) || tests.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Tests array is required and must not be empty'
      });
    }

    // Validate each test
    const validationErrors = [];
    tests.forEach((test, index) => {
      if (!test.title?.trim()) {
        validationErrors.push(`Test ${index + 1}: Title is required`);
      }
      if (!test.subject?.trim()) {
        validationErrors.push(`Test ${index + 1}: Subject is required`);
      }
      if (!test.examType?.trim()) {
        validationErrors.push(`Test ${index + 1}: Exam type is required`);
      }
      if (!test.duration || test.duration < 1) {
        validationErrors.push(`Test ${index + 1}: Duration must be at least 1 minute`);
      }
      if (test.type === 'Paid' && (!test.price || test.price < 1)) {
        validationErrors.push(`Test ${index + 1}: Price must be at least ₹1 for paid tests`);
      }
    });

    if (validationErrors.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: validationErrors
      });
    }

    // Create tests
    const createdTests = [];
    const errors = [];

    for (let i = 0; i < tests.length; i++) {
      try {
        const test = tests[i];
        const createdTest = await Test.create({
          title: test.title.trim(),
          subject: test.subject.trim(),
          examType: test.examType.trim(),
          duration: test.duration,
          type: test.type,
          level: test.level || 'medium',
          price: test.type === 'Paid' ? test.price : 0,
          questions: test.questions || [],
          targetExam: test.targetExam,
          isActive: test.isActive !== undefined ? test.isActive : true
        });
        createdTests.push(createdTest);
      } catch (error) {
        console.error(`Error creating test ${i + 1}:`, error);
        errors.push(`Test ${i + 1}: ${error.message}`);
      }
    }

    res.status(201).json({
      success: true,
      data: {
        created: createdTests,
        errors: errors,
        total: tests.length,
        successful: createdTests.length,
        failed: errors.length
      }
    });
  } catch (error) {
    console.error('Error creating bulk tests:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
};

// @desc    Update test
// @route   PUT /api/admin/tests/:id
// @access  Private (Admin)
const updateTest = async (req, res) => {
  try {
    const test = await Test.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!test) {
      return res.status(404).json({ 
        success: false, 
        message: 'Test not found' 
      });
    }

    res.json({
      success: true,
      data: test
    });
  } catch (error) {
    console.error('Error updating test:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
};

// @desc    Delete test
// @route   DELETE /api/admin/tests/:id
// @access  Private (Admin)
const deleteTest = async (req, res) => {
  try {
    const test = await Test.findByIdAndDelete(req.params.id);

    if (!test) {
      return res.status(404).json({ 
        success: false, 
        message: 'Test not found' 
      });
    }

    // Also delete related attempts
    await Attempt.deleteMany({ test: req.params.id });

    res.json({ 
      success: true, 
      message: 'Test deleted successfully' 
    });
  } catch (error) {
    console.error('Error deleting test:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
};

module.exports = {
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
}; 
const Attempt = require('../models/Attempt');
const Test = require('../models/Test');
const Question = require('../models/Question');

// @desc    Create new attempt
// @route   POST /api/attempts
// @access  Private
const createAttempt = async (req, res) => {
  try {
    console.log('Creating attempt with body:', req.body);
    console.log('User:', req.user);
    
    const { testId, test: testParam } = req.body;
    const testIdToUse = testId || testParam; // Support both testId and test parameters
    const userId = req.user._id;

    console.log('Test ID to use:', testIdToUse);
    console.log('User ID:', userId);

    // Check if test exists
    const test = await Test.findById(testIdToUse).populate('questions');
    console.log('Found test:', test);
    console.log('Test questions count:', test?.questions?.length || 0);
    
    if (!test) {
      return res.status(404).json({ message: 'Test not found' });
    }
    
    if (!test.questions || test.questions.length === 0) {
      return res.status(400).json({ message: 'Test has no questions' });
    }

    // Check if user already has an attempt for this test
    const existingAttempt = await Attempt.findOne({ user: userId, test: testIdToUse });
    console.log('Existing attempt:', existingAttempt);
    console.log('User role:', req.user.role);
    
    // Allow admin users to take tests multiple times for testing purposes
    if (existingAttempt && req.user.role !== 'admin') {
      return res.status(400).json({ message: 'You have already attempted this test' });
    }
    
    // For admin users, if attempt exists, delete it to allow retaking
    if (existingAttempt && req.user.role === 'admin') {
      console.log('Admin user - deleting existing attempt to allow retaking');
      await Attempt.findByIdAndDelete(existingAttempt._id);
    }

    // Create attempt with empty answers
    const attempt = await Attempt.create({
      user: userId,
      test: testIdToUse,
      answers: test.questions.map(question => ({
        question: question._id,
        selectedOption: null,
        isCorrect: null
      }))
    });

    console.log('Created attempt:', attempt);

    res.status(201).json({ success: true, data: attempt });
  } catch (error) {
    console.error('Error creating attempt:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Submit attempt
// @route   POST /api/attempts/:id/submit
// @access  Private
const submitAttempt = async (req, res) => {
  try {
    console.log('Submitting attempt with ID:', req.params.id);
    console.log('Submit body:', req.body);
    console.log('User:', req.user);
    
    const { answers } = req.body;
    const attemptId = req.params.id;
    const userId = req.user._id;

    const attempt = await Attempt.findById(attemptId);
    console.log('Found attempt:', attempt);
    
    if (!attempt) {
      return res.status(404).json({ message: 'Attempt not found' });
    }

    if (attempt.user.toString() !== userId.toString()) {
      console.log('Authorization failed - attempt user:', attempt.user.toString(), 'current user:', userId.toString());
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Get test questions for validation
    const test = await Test.findById(attempt.test).populate('questions');
    const questions = test.questions;
    console.log('Test questions:', questions);

    // Calculate score and accuracy
    let correctAnswers = 0;
    const updatedAnswers = answers.map(answer => {
      const question = questions.find(q => q._id.toString() === answer.question);
      const isCorrect = question && answer.selectedOption === question.correctOption;
      if (isCorrect) correctAnswers++;
      
      return {
        question: answer.question,
        selectedOption: answer.selectedOption,
        isCorrect
      };
    });

    const score = Math.round((correctAnswers / questions.length) * 100);
    const accuracy = Math.round((correctAnswers / answers.length) * 100);

    console.log('Calculated score:', score, 'accuracy:', accuracy);

    // Update attempt
    attempt.answers = updatedAnswers;
    attempt.score = score;
    attempt.accuracy = accuracy;
    attempt.timeTaken = req.body.timeTaken || 0;
    await attempt.save();

    console.log('Updated attempt:', attempt);

    res.json({ success: true, data: attempt });
  } catch (error) {
    console.error('Error submitting attempt:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get attempts by user
// @route   GET /api/attempts/user
// @access  Private
const getAttemptsByUser = async (req, res) => {
  try {
    const attempts = await Attempt.find({ user: req.user._id })
      .populate('test', 'title subject examType')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: attempts });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get attempt by ID
// @route   GET /api/attempts/:id
// @access  Private
const getAttemptById = async (req, res) => {
  try {
    const attempt = await Attempt.findById(req.params.id)
      .populate('test')
      .populate('answers.question', 'questionText options correctOption explanation');

    if (!attempt) {
      return res.status(404).json({ message: 'Attempt not found' });
    }

    if (attempt.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    res.json({ success: true, data: attempt });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  createAttempt,
  submitAttempt,
  getAttemptsByUser,
  getAttemptById
}; 
const TargetExam = require('../models/TargetExam');

// @desc    Get all target exams
// @route   GET /api/target-exams
// @access  Public
const getTargetExams = async (req, res) => {
  try {
    const targetExams = await TargetExam.find({ isActive: true }).sort({ name: 1 });
    res.json({ success: true, data: targetExams });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get target exam by ID
// @route   GET /api/target-exams/:id
// @access  Public
const getTargetExamById = async (req, res) => {
  try {
    const targetExam = await TargetExam.findById(req.params.id);

    if (!targetExam) {
      return res.status(404).json({ message: 'Target exam not found' });
    }

    res.json({ success: true, data: targetExam });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Create new target exam
// @route   POST /api/target-exams
// @access  Private (Admin)
const createTargetExam = async (req, res) => {
  try {
    const { name, description } = req.body;

    // Check if target exam already exists
    const existingExam = await TargetExam.findOne({ name });
    if (existingExam) {
      return res.status(400).json({ message: 'Target exam already exists' });
    }

    const targetExam = await TargetExam.create({
      name,
      description
    });

    res.status(201).json({ success: true, data: targetExam });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update target exam
// @route   PUT /api/target-exams/:id
// @access  Private (Admin)
const updateTargetExam = async (req, res) => {
  try {
    const { name, description, isActive } = req.body;

    // Check if name is being changed and if it already exists
    if (name) {
      const existingExam = await TargetExam.findOne({ 
        name, 
        _id: { $ne: req.params.id } 
      });
      
      if (existingExam) {
        return res.status(400).json({ message: 'Target exam with this name already exists' });
      }
    }

    const targetExam = await TargetExam.findByIdAndUpdate(
      req.params.id,
      { name, description, isActive },
      { new: true }
    );

    if (!targetExam) {
      return res.status(404).json({ message: 'Target exam not found' });
    }

    res.json({ success: true, data: targetExam });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Delete target exam
// @route   DELETE /api/target-exams/:id
// @access  Private (Admin)
const deleteTargetExam = async (req, res) => {
  try {
    const targetExam = await TargetExam.findByIdAndDelete(req.params.id);

    if (!targetExam) {
      return res.status(404).json({ message: 'Target exam not found' });
    }

    res.json({ message: 'Target exam deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getTargetExams,
  getTargetExamById,
  createTargetExam,
  updateTargetExam,
  deleteTargetExam
};
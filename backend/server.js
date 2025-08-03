const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
require('dotenv').config();

const app = express();

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/tests', require('./routes/tests'));
app.use('/api/attempts', require('./routes/attempts'));
app.use('/api/leaderboard', require('./routes/leaderboard'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/target-exams', require('./routes/targetExams'));

// Sample data creation function
const createSampleData = async () => {
  try {
    const Test = require('./models/Test');
    const Question = require('./models/Question');
    
    // Check if tests already exist
    const existingTests = await Test.countDocuments();
    if (existingTests > 0) {
      console.log('Sample data already exists, skipping...');
      return;
    }

    console.log('Creating sample test data...');

    // Create sample questions
    const sampleQuestions = [
      {
        questionText: "What is the capital of India?",
        options: ["Mumbai", "Delhi", "Kolkata", "Chennai"],
        correctOption: 1,
        explanation: "Delhi is the capital of India.",
        subject: "General Knowledge",
        level: "easy"
      },
      {
        questionText: "Which planet is closest to the Sun?",
        options: ["Venus", "Mercury", "Earth", "Mars"],
        correctOption: 1,
        explanation: "Mercury is the closest planet to the Sun.",
        subject: "Science",
        level: "easy"
      },
      {
        questionText: "What is 2 + 2?",
        options: ["3", "4", "5", "6"],
        correctOption: 1,
        explanation: "2 + 2 = 4",
        subject: "Mathematics",
        level: "easy"
      },
      {
        questionText: "Who wrote 'Romeo and Juliet'?",
        options: ["Charles Dickens", "William Shakespeare", "Jane Austen", "Mark Twain"],
        correctOption: 1,
        explanation: "William Shakespeare wrote 'Romeo and Juliet'.",
        subject: "Literature",
        level: "medium"
      },
      {
        questionText: "What is the chemical symbol for gold?",
        options: ["Ag", "Au", "Fe", "Cu"],
        correctOption: 1,
        explanation: "Au is the chemical symbol for gold.",
        subject: "Chemistry",
        level: "medium"
      }
    ];

    const createdQuestions = await Question.insertMany(sampleQuestions);
    const questionIds = createdQuestions.map(q => q._id);

    // Create sample tests
    const sampleTests = [
      {
        title: "JEE Main Mathematics",
        subject: "Mathematics",
        examType: "JEE Main",
        duration: 60,
        type: "Free",
        level: "medium",
        questions: questionIds.slice(0, 3),
        isActive: true
      },
      {
        title: "NEET Biology",
        subject: "Biology",
        examType: "NEET",
        duration: 90,
        type: "Free",
        level: "hard",
        questions: questionIds.slice(0, 4),
        isActive: true
      },
      {
        title: "CAT Verbal Ability",
        subject: "Verbal Ability",
        examType: "CAT",
        duration: 45,
        type: "Paid",
        level: "hard",
        price: 299,
        questions: questionIds.slice(0, 5),
        isActive: true
      },
      {
        title: "UPSC General Studies",
        subject: "General Studies",
        examType: "UPSC",
        duration: 120,
        type: "Paid",
        level: "hard",
        price: 499,
        questions: questionIds.slice(0, 5),
        isActive: true
      }
    ];

    await Test.insertMany(sampleTests);
    console.log('Sample data created successfully!');
  } catch (error) {
    console.error('Error creating sample data:', error);
  }
};

const PORT = process.env.PORT || 5000;

app.listen(PORT, async () => {
  console.log(`Server running on port ${PORT}`);
  
  // Create sample data after server starts
  await createSampleData();
});
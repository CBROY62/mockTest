import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { testsAPI, attemptsAPI } from '../services/api';
import { Test, Question } from '../types';
import { useAuth } from '../contexts/AuthContext';
import Navbar from '../components/Navbar';
import Loader from '../components/Loader';


interface Answer {
  question: string;
  selectedOption: number | null;
}

const TestAttempt: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [test, setTest] = useState<Test | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [markedForReview, setMarkedForReview] = useState<Set<number>>(new Set());
  const [timeLeft, setTimeLeft] = useState(0);
  const [loading, setLoading] = useState(true);
  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Debug: Check if user is authenticated
  useEffect(() => {
    console.log('TestAttempt - User:', user);
    console.log('TestAttempt - Token:', localStorage.getItem('token'));
    
    // Redirect if not authenticated
    if (!user) {
      toast.error('Please login to take this test');
      navigate('/login');
      return;
    }
  }, [user, navigate]);

  useEffect(() => {
    const fetchTest = async () => {
      try {
        console.log('Fetching test with ID:', id);
        
        // Fetch test data
        const testResponse = await testsAPI.getById(id!);
        console.log('Test response:', testResponse);
        
        // Handle new API response format: { success: true, data: test }
        const testData = testResponse.data?.data || testResponse.data || testResponse;
        console.log('Test data:', testData);
        
        if (!testData) {
          throw new Error('Test not found');
        }
        
        setTest(testData);
        setTimeLeft(testData.duration * 60); // Convert minutes to seconds

        // Create attempt
        console.log('Creating attempt for test:', id);
        const attemptResponse = await attemptsAPI.create({ test: id! });
        console.log('Attempt response:', attemptResponse);
        
        // Handle new API response format: { success: true, data: attempt }
        const attemptData = attemptResponse.data?.data || attemptResponse.data || attemptResponse;
        console.log('Attempt data:', attemptData);
        
        if (!attemptData) {
          throw new Error('Failed to create attempt');
        }
        
        setAttemptId(attemptData._id);

        // Fetch questions for this test
        console.log('Fetching questions for test:', id);
        const questionsResponse = await testsAPI.getQuestions(id!);
        console.log('Questions response:', questionsResponse);
        
        // Handle new API response format: { success: true, data: questions }
        const fetchedQuestions = questionsResponse.data?.data || questionsResponse.data || questionsResponse;
        console.log('Fetched questions:', fetchedQuestions);
        
        if (!fetchedQuestions || !Array.isArray(fetchedQuestions)) {
          throw new Error('Failed to load questions');
        }
        
        setQuestions(fetchedQuestions);
        
        // Initialize answers based on fetched questions
        const initialAnswers = fetchedQuestions.map(question => ({
          question: question._id,
          selectedOption: null
        }));
        setAnswers(initialAnswers);
      } catch (error) {
        console.error('Error loading test:', error);
        toast.error('Failed to load test');
      } finally {
        setLoading(false);
      }
    };
    
    if (id && user) {
      fetchTest();
    }
  }, [id, user]);

  // Timer effect
  useEffect(() => {
    if (timeLeft <= 0) {
      handleSubmit();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft]);

  const handleAnswerSelect = (optionIndex: number) => {
    const newAnswers = [...answers];
    newAnswers[currentQuestionIndex] = {
      ...newAnswers[currentQuestionIndex],
      selectedOption: optionIndex
    };
    setAnswers(newAnswers);
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleMarkForReview = () => {
    const newMarked = new Set(markedForReview);
    if (newMarked.has(currentQuestionIndex)) {
      newMarked.delete(currentQuestionIndex);
    } else {
      newMarked.add(currentQuestionIndex);
    }
    setMarkedForReview(newMarked);
  };

  const handleSubmit = async () => {
    if (submitting) return;
    setSubmitting(true);

    try {
      console.log('Submitting attempt:', attemptId);
      console.log('Answers:', answers);
      
      const response = await attemptsAPI.submit(attemptId!, answers);
      console.log('Submit response:', response);
      
      // Handle new API response format: { success: true, data: result }
      const result = response.data?.data || response.data || response;
      console.log('Submit result:', result);
      
      if (result) {
        toast.success('Test submitted successfully!');
        navigate(`/result/${attemptId}`);
      } else {
        throw new Error('Invalid response from server');
      }
    } catch (error) {
      console.error('Error submitting test:', error);
      toast.error('Failed to submit test');
    } finally {
      setSubmitting(false);
    }
  };

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-64">
          <Loader size="lg" />
        </div>
      </div>
    );
  }

  if (!test || !questions.length) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-64">
          <p className="text-gray-600">Test not found</p>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const currentAnswer = answers[currentQuestionIndex];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">{test.title}</h1>
          <p className="text-gray-600">{test.subject} • {test.examType}</p>
        </div>

        {/* Timer */}
        <div className="card mb-6">
          <div className="flex items-center justify-between">
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">
                {formatTime(timeLeft)}
              </div>
              <div className="text-sm text-gray-600">Time Remaining</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">
                {currentQuestionIndex + 1} / {questions.length}
              </div>
              <div className="text-sm text-gray-600">Question</div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Question Section */}
          <div className="lg:col-span-3">
            <div className="card">
              <div className="mb-6">
                <h2 className="text-lg font-medium text-gray-900 mb-4">
                  Question {currentQuestionIndex + 1}
                </h2>
                <p className="text-gray-700">{currentQuestion.questionText}</p>
              </div>

              <div className="space-y-3">
                {currentQuestion.options.map((option, index) => (
                  <button
                    key={index}
                    onClick={() => handleAnswerSelect(index)}
                    className={`w-full p-4 text-left rounded-lg border-2 transition-colors ${
                      currentAnswer?.selectedOption === index
                        ? 'border-primary-500 bg-primary-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center">
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center mr-3 ${
                        currentAnswer?.selectedOption === index
                          ? 'border-primary-500 bg-primary-500'
                          : 'border-gray-300'
                      }`}>
                        {currentAnswer?.selectedOption === index && (
                          <div className="w-2 h-2 bg-white rounded-full"></div>
                        )}
                      </div>
                      <span className="text-gray-900">{option}</span>
                    </div>
                  </button>
                ))}
              </div>

              {/* Navigation */}
              <div className="flex justify-between mt-8">
                <button
                  onClick={handlePrevious}
                  disabled={currentQuestionIndex === 0}
                  className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                
                <div className="flex space-x-3">
                  <button
                    onClick={handleMarkForReview}
                    className={`px-4 py-2 rounded-lg text-sm font-medium ${
                      markedForReview.has(currentQuestionIndex)
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {markedForReview.has(currentQuestionIndex) ? 'Marked' : 'Mark for Review'}
                  </button>
                  
                  {currentQuestionIndex === questions.length - 1 ? (
                    <button
                      onClick={handleSubmit}
                      disabled={submitting}
                      className="btn-primary disabled:opacity-50"
                    >
                      {submitting ? 'Submitting...' : 'Submit Test'}
                    </button>
                  ) : (
                    <button
                      onClick={handleNext}
                      className="btn-primary"
                    >
                      Next
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Question Navigator */}
          <div className="lg:col-span-1">
            <div className="card">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Question Navigator</h3>
              <div className="grid grid-cols-5 gap-2">
                {questions.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentQuestionIndex(index)}
                    className={`w-10 h-10 rounded-lg text-sm font-medium ${
                      index === currentQuestionIndex
                        ? 'bg-primary-600 text-white'
                        : answers[index]?.selectedOption !== null
                        ? 'bg-green-100 text-green-800'
                        : markedForReview.has(index)
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {index + 1}
                  </button>
                ))}
              </div>
              
              <div className="mt-4 space-y-2 text-sm">
                <div className="flex items-center">
                  <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
                  <span>Answered</span>
                </div>
                <div className="flex items-center">
                  <div className="w-3 h-3 bg-yellow-500 rounded-full mr-2"></div>
                  <span>Marked for Review</span>
                </div>
                <div className="flex items-center">
                  <div className="w-3 h-3 bg-gray-300 rounded-full mr-2"></div>
                  <span>Unanswered</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TestAttempt;
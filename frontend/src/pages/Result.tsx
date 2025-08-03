import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { attemptsAPI } from '../services/api';
import { Attempt } from '../types';
import Navbar from '../components/Navbar';
import Loader from '../components/Loader';

interface ResultData {
  _id: string;
  user: string;
  test: {
    _id: string;
    title: string;
    subject: string;
    examType: string;
    duration: number;
  };
  answers: Array<{
    question: {
      _id: string;
      questionText: string;
      options: string[];
      correctOption: number;
      explanation?: string;
    };
    selectedOption: number | null;
    isCorrect: boolean;
  }>;
  score: number;
  accuracy: number;
  rank?: number;
  timeTaken?: number;
  createdAt: string;
  updatedAt: string;
}

const Result: React.FC = () => {
  const { attemptId } = useParams<{ attemptId: string }>();
  const [result, setResult] = useState<ResultData | null>(null);
  const [loading, setLoading] = useState(true);
  const [showReview, setShowReview] = useState(false);

  useEffect(() => {
    const fetchResult = async () => {
      try {
        const response = await attemptsAPI.getById(attemptId!);
        // For now, we'll use the basic attempt data and mock the detailed structure
        const attemptData = response.data.data;
        
        // Create a mock detailed result structure
        const mockResult: ResultData = {
          ...attemptData,
          test: {
            _id: attemptData.test,
            title: 'Mock Test',
            subject: 'General',
            examType: 'Practice',
            duration: 60
          },
          answers: attemptData.answers.map((answer: any, index: number) => ({
            question: {
              _id: answer.question,
              questionText: `Question ${index + 1}`,
              options: ['Option A', 'Option B', 'Option C', 'Option D'],
              correctOption: 0,
              explanation: 'This is a sample explanation.'
            },
            selectedOption: answer.selectedOption,
            isCorrect: answer.isCorrect
          }))
        };
        
        setResult(mockResult);
      } catch (error) {
        toast.error('Failed to load result');
      } finally {
        setLoading(false);
      }
    };

    fetchResult();
  }, [attemptId]);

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

  if (!result) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-64">
          <p className="text-gray-600">Result not found</p>
        </div>
      </div>
    );
  }

  const totalQuestions = result.answers.length;
  const correctAnswers = result.answers.filter(a => a.isCorrect).length;
  const incorrectAnswers = result.answers.filter(a => a.selectedOption !== null && !a.isCorrect).length;
  const unanswered = result.answers.filter(a => a.selectedOption === null).length;

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}h ${minutes}m ${secs}s`;
    }
    return `${minutes}m ${secs}s`;
  };

  const getPerformanceColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getPerformanceMessage = (score: number) => {
    if (score >= 80) return 'Excellent!';
    if (score >= 60) return 'Good!';
    if (score >= 40) return 'Fair';
    return 'Needs Improvement';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Test Result</h1>
          <p className="mt-2 text-gray-600">
            {result.test.title} • {result.test.subject}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Score Overview */}
          <div className="lg:col-span-2">
            <div className="card mb-6">
              <div className="text-center">
                <div className={`text-6xl font-bold ${getPerformanceColor(result.score)}`}>
                  {result.score}%
                </div>
                <div className="text-xl font-medium text-gray-900 mt-2">
                  {getPerformanceMessage(result.score)}
                </div>
                <div className="text-gray-600 mt-1">
                  {correctAnswers} out of {totalQuestions} correct
                </div>
              </div>

              {/* Performance Stats */}
              <div className="grid grid-cols-3 gap-4 mt-8">
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">{correctAnswers}</div>
                  <div className="text-sm text-gray-600">Correct</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-red-600">{incorrectAnswers}</div>
                  <div className="text-sm text-gray-600">Incorrect</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-600">{unanswered}</div>
                  <div className="text-sm text-gray-600">Unanswered</div>
                </div>
              </div>
            </div>

            {/* Pie Chart */}
            <div className="card mb-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Answer Distribution</h3>
              <div className="flex items-center justify-center">
                <div className="relative w-48 h-48">
                  <svg className="w-48 h-48 transform -rotate-90">
                    <circle
                      cx="96"
                      cy="96"
                      r="80"
                      stroke="currentColor"
                      strokeWidth="16"
                      fill="transparent"
                      className="text-gray-200"
                    />
                    <circle
                      cx="96"
                      cy="96"
                      r="80"
                      stroke="currentColor"
                      strokeWidth="16"
                      fill="transparent"
                      className="text-green-500"
                      strokeDasharray={`${(correctAnswers / totalQuestions) * 502.4} 502.4`}
                      strokeDashoffset="0"
                    />
                    <circle
                      cx="96"
                      cy="96"
                      r="80"
                      stroke="currentColor"
                      strokeWidth="16"
                      fill="transparent"
                      className="text-red-500"
                      strokeDasharray={`${(incorrectAnswers / totalQuestions) * 502.4} 502.4`}
                      strokeDashoffset={`-${(correctAnswers / totalQuestions) * 502.4}`}
                    />
                    <circle
                      cx="96"
                      cy="96"
                      r="80"
                      stroke="currentColor"
                      strokeWidth="16"
                      fill="transparent"
                      className="text-gray-400"
                      strokeDasharray={`${(unanswered / totalQuestions) * 502.4} 502.4`}
                      strokeDashoffset={`-${((correctAnswers + incorrectAnswers) / totalQuestions) * 502.4}`}
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-gray-900">{result.accuracy}%</div>
                      <div className="text-sm text-gray-600">Accuracy</div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex justify-center space-x-6 mt-4">
                <div className="flex items-center">
                  <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
                  <span className="text-sm text-gray-600">Correct</span>
                </div>
                <div className="flex items-center">
                  <div className="w-3 h-3 bg-red-500 rounded-full mr-2"></div>
                  <span className="text-sm text-gray-600">Incorrect</span>
                </div>
                <div className="flex items-center">
                  <div className="w-3 h-3 bg-gray-400 rounded-full mr-2"></div>
                  <span className="text-sm text-gray-600">Unanswered</span>
                </div>
              </div>
            </div>

            {/* Test Details */}
            <div className="card">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Test Details</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-sm text-gray-600">Test Name</div>
                  <div className="font-medium">{result.test.title}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">Subject</div>
                  <div className="font-medium">{result.test.subject}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">Exam Type</div>
                  <div className="font-medium">{result.test.examType}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">Duration</div>
                  <div className="font-medium">{result.test.duration} minutes</div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">Time Taken</div>
                  <div className="font-medium">{formatTime(result.timeTaken || 0)}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-600">Date</div>
                  <div className="font-medium">
                    {new Date(result.createdAt).toLocaleDateString()}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            {/* Quick Actions */}
            <div className="card mb-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <button
                  onClick={() => setShowReview(!showReview)}
                  className="w-full btn-primary"
                >
                  {showReview ? 'Hide' : 'Show'} Answer Review
                </button>
                <Link
                  to="/tests"
                  className="w-full btn-secondary text-center block"
                >
                  Take Another Test
                </Link>
                <Link
                  to="/dashboard"
                  className="w-full btn-secondary text-center block"
                >
                  Back to Dashboard
                </Link>
              </div>
            </div>

            {/* Performance Insights */}
            <div className="card">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Performance Insights</h3>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm">
                    <span>Overall Score</span>
                    <span className="font-medium">{result.score}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                    <div 
                      className={`h-2 rounded-full ${getPerformanceColor(result.score).replace('text-', 'bg-')}`}
                      style={{ width: `${result.score}%` }}
                    ></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm">
                    <span>Accuracy</span>
                    <span className="font-medium">{result.accuracy}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                    <div 
                      className={`h-2 rounded-full ${getPerformanceColor(result.accuracy).replace('text-', 'bg-')}`}
                      style={{ width: `${result.accuracy}%` }}
                    ></div>
                  </div>
                </div>
                {result.rank && (
                  <div className="text-center p-3 bg-primary-50 rounded-lg">
                    <div className="text-2xl font-bold text-primary-600">#{result.rank}</div>
                    <div className="text-sm text-primary-600">Your Rank</div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Answer Review */}
        {showReview && (
          <div className="mt-8">
            <div className="card">
              <h3 className="text-lg font-medium text-gray-900 mb-6">Answer Review</h3>
              <div className="space-y-6">
                {result.answers.map((answer, index) => (
                  <div key={index} className="border rounded-lg p-4">
                    <div className="flex items-start justify-between mb-3">
                      <h4 className="font-medium text-gray-900">
                        Question {index + 1}
                      </h4>
                      <div className="flex items-center space-x-2">
                        {answer.isCorrect ? (
                          <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full">
                            Correct
                          </span>
                        ) : answer.selectedOption !== null ? (
                          <span className="px-2 py-1 text-xs font-medium bg-red-100 text-red-800 rounded-full">
                            Incorrect
                          </span>
                        ) : (
                          <span className="px-2 py-1 text-xs font-medium bg-gray-100 text-gray-800 rounded-full">
                            Unanswered
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <p className="text-gray-700 mb-4">{answer.question.questionText}</p>
                    
                    <div className="space-y-2">
                      {answer.question.options.map((option, optionIndex) => (
                        <div
                          key={optionIndex}
                          className={`p-3 rounded-lg border-2 ${
                            optionIndex === answer.question.correctOption
                              ? 'border-green-500 bg-green-50'
                              : optionIndex === answer.selectedOption
                              ? 'border-red-500 bg-red-50'
                              : 'border-gray-200'
                          }`}
                        >
                          <div className="flex items-center">
                            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center mr-3 ${
                              optionIndex === answer.question.correctOption
                                ? 'border-green-500 bg-green-500'
                                : optionIndex === answer.selectedOption
                                ? 'border-red-500 bg-red-500'
                                : 'border-gray-300'
                            }`}>
                              {optionIndex === answer.question.correctOption && (
                                <div className="w-2 h-2 bg-white rounded-full"></div>
                              )}
                              {optionIndex === answer.selectedOption && optionIndex !== answer.question.correctOption && (
                                <div className="w-2 h-2 bg-white rounded-full"></div>
                              )}
                            </div>
                            <span className="text-gray-900">{option}</span>
                            {optionIndex === answer.question.correctOption && (
                              <span className="ml-2 text-xs font-medium text-green-600">Correct Answer</span>
                            )}
                            {optionIndex === answer.selectedOption && optionIndex !== answer.question.correctOption && (
                              <span className="ml-2 text-xs font-medium text-red-600">Your Answer</span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                    
                    {answer.question.explanation && (
                      <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                        <div className="text-sm font-medium text-blue-900 mb-1">Explanation:</div>
                        <div className="text-sm text-blue-800">{answer.question.explanation}</div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Result; 
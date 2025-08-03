import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { attemptsAPI } from '../services/api';
import { Attempt } from '../types';
import { useAuth } from '../contexts/AuthContext';
import Navbar from '../components/Navbar';
import Loader from '../components/Loader';

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAttempts = async () => {
      try {
        console.log('Fetching attempts for user:', user);
        const response = await attemptsAPI.getByUser();
        console.log('Attempts response:', response);
        // Ensure we always have an array
        setAttempts(response.data?.data || []);
      } catch (error) {
        console.error('Failed to load test history:', error);
        // For now, let's set empty attempts instead of showing error
        setAttempts([]);
        // toast.error('Failed to load test history');
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchAttempts();
    } else {
      console.log('No user found, skipping attempts fetch');
      setLoading(false);
    }
  }, [user]);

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

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString();
    } catch (error) {
      return 'Invalid Date';
    }
  };

  // Ensure attempts is always an array
  const safeAttempts = attempts || [];
  const attemptsLength = safeAttempts.length;

  // Show loading if user is not loaded yet
  if (!user) {
    console.log('No user, showing loading');
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-64">
          <Loader size="lg" />
        </div>
      </div>
    );
  }

  if (loading) {
    console.log('Loading attempts, showing loader');
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-64">
          <Loader size="lg" />
        </div>
      </div>
    );
  }

  console.log('Rendering dashboard with user:', user);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="mt-2 text-gray-600">
            Welcome back, {user?.name || 'User'}! Here's your test performance overview.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Section */}
          <div className="lg:col-span-1">
            <div className="card">
              <div className="text-center">
                <div className="h-24 w-24 rounded-full bg-primary-100 flex items-center justify-center mx-auto mb-4">
                  {user?.photo ? (
                    <img className="h-24 w-24 rounded-full" src={user.photo} alt={user.name} />
                  ) : (
                    <span className="text-2xl font-bold text-primary-600">
                      {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                    </span>
                  )}
                </div>
                <h2 className="text-xl font-semibold text-gray-900">{user?.name || 'User'}</h2>
                <p className="text-gray-600">{user?.mobile || 'No mobile'}</p>
                {user?.targetExam && (
                  <p className="text-sm text-gray-500 mt-1">Target: {user.targetExam}</p>
                )}
              </div>

              <div className="mt-6 space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Member since</span>
                  <span className="font-medium">{formatDate(user?.createdAt || '')}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Tests taken</span>
                  <span className="font-medium">{attemptsLength}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Average score</span>
                  <span className="font-medium">
                    {attemptsLength > 0 
                      ? Math.round(safeAttempts.reduce((sum, attempt) => sum + (attempt.score || 0), 0) / attemptsLength)
                      : 0}%
                  </span>
                </div>
              </div>

              <div className="mt-6 space-y-3">
                <Link
                  to="/tests"
                  className="w-full btn-primary text-center block"
                >
                  Take a Test
                </Link>
                <Link
                  to="/profile"
                  className="w-full btn-secondary text-center block"
                >
                  Edit Profile
                </Link>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="card text-center">
                <div className="text-3xl font-bold text-primary-600 mb-2">
                  {attemptsLength}
                </div>
                <div className="text-sm text-gray-600">Tests Completed</div>
              </div>
              <div className="card text-center">
                <div className="text-3xl font-bold text-green-600 mb-2">
                  {attemptsLength > 0 
                    ? Math.round(safeAttempts.reduce((sum, attempt) => sum + (attempt.accuracy || 0), 0) / attemptsLength)
                    : 0}%
                </div>
                <div className="text-sm text-gray-600">Average Accuracy</div>
              </div>
              <div className="card text-center">
                <div className="text-3xl font-bold text-blue-600 mb-2">
                  {attemptsLength > 0 
                    ? Math.round(safeAttempts.reduce((sum, attempt) => sum + (attempt.score || 0), 0) / attemptsLength)
                    : 0}%
                </div>
                <div className="text-sm text-gray-600">Average Score</div>
              </div>
            </div>

            {/* Recent Attempts */}
            <div className="card">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-medium text-gray-900">Recent Test Attempts</h3>
                <Link
                  to="/tests"
                  className="text-sm text-primary-600 hover:text-primary-500"
                >
                  View All Tests
                </Link>
              </div>

              {attemptsLength > 0 ? (
                <div className="space-y-4">
                  {safeAttempts.slice(0, 5).map((attempt) => (
                    <div key={attempt._id} className="border rounded-lg p-4 hover:bg-gray-50">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium text-gray-900">Test #{attempt._id?.slice(-6) || 'Unknown'}</h4>
                          <p className="text-sm text-gray-600">{formatDate(attempt.createdAt || '')}</p>
                        </div>
                        <div className="text-right">
                          <div className={`text-lg font-bold ${getPerformanceColor(attempt.score || 0)}`}>
                            {attempt.score || 0}%
                          </div>
                          <div className="text-sm text-gray-600">
                            {getPerformanceMessage(attempt.score || 0)}
                          </div>
                        </div>
                      </div>
                      <div className="mt-3 flex items-center justify-between text-sm">
                        <span className="text-gray-600">
                          Accuracy: {attempt.accuracy || 0}%
                        </span>
                        {attempt.rank && (
                          <span className="text-gray-600">
                            Rank: #{attempt.rank}
                          </span>
                        )}
                      </div>
                      <div className="mt-3">
                        <Link
                          to={`/result/${attempt._id}`}
                          className="text-sm text-primary-600 hover:text-primary-500"
                        >
                          View Details →
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <h3 className="mt-2 text-sm font-medium text-gray-900">No tests taken yet</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Start your first mock test to see your performance here.
                  </p>
                  <div className="mt-6">
                    <Link
                      to="/tests"
                      className="btn-primary"
                    >
                      Take Your First Test
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Actions */}
            <div className="card">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Link
                  to="/tests"
                  className="flex items-center p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className="h-10 w-10 bg-primary-100 rounded-lg flex items-center justify-center mr-4">
                    <svg className="h-5 w-5 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">Browse Tests</h4>
                    <p className="text-sm text-gray-600">Find and take mock tests</p>
                  </div>
                </Link>

                <Link
                  to="/leaderboard"
                  className="flex items-center p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className="h-10 w-10 bg-yellow-100 rounded-lg flex items-center justify-center mr-4">
                    <svg className="h-5 w-5 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">Leaderboard</h4>
                    <p className="text-sm text-gray-600">View rankings</p>
                  </div>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard; 
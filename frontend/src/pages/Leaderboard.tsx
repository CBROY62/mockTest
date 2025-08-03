import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { leaderboardAPI, testsAPI } from '../services/api';
import { LeaderboardEntry, Test } from '../types';
import { useAuth } from '../contexts/AuthContext';
import Navbar from '../components/Navbar';
import Loader from '../components/Loader';

const Leaderboard: React.FC = () => {
  const { testId } = useParams<{ testId: string }>();
  const { user } = useAuth();
  
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [test, setTest] = useState<Test | null>(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState<'all' | 'daily' | 'weekly'>('all');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [leaderboardResponse, testResponse] = await Promise.all([
          leaderboardAPI.getByTest(testId!, period),
          testsAPI.getById(testId!)
        ]);
        
        setLeaderboard(leaderboardResponse.data.data);
        setTest(testResponse.data.data);
      } catch (error) {
        toast.error('Failed to load leaderboard');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [testId, period]);

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}h ${minutes}m ${secs}s`;
    }
    return `${minutes}m ${secs}s`;
  };

  const getRankBadge = (rank: number) => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return `#${rank}`;
  };

  const getRankColor = (rank: number) => {
    if (rank === 1) return 'bg-yellow-100 text-yellow-800';
    if (rank === 2) return 'bg-gray-100 text-gray-800';
    if (rank === 3) return 'bg-orange-100 text-orange-800';
    return 'bg-gray-50 text-gray-600';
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

  if (!test) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-64">
          <p className="text-gray-600">Test not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Leaderboard</h1>
          <p className="mt-2 text-gray-600">
            {test.title} • {test.subject} • {test.examType}
          </p>
        </div>

        {/* Filters */}
        <div className="card mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-medium text-gray-900">Period Filter</h3>
              <p className="text-sm text-gray-600">Select time period for rankings</p>
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => setPeriod('all')}
                className={`px-4 py-2 rounded-lg text-sm font-medium ${
                  period === 'all'
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                All Time
              </button>
              <button
                onClick={() => setPeriod('weekly')}
                className={`px-4 py-2 rounded-lg text-sm font-medium ${
                  period === 'weekly'
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                This Week
              </button>
              <button
                onClick={() => setPeriod('daily')}
                className={`px-4 py-2 rounded-lg text-sm font-medium ${
                  period === 'daily'
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Today
              </button>
            </div>
          </div>
        </div>

        {/* Leaderboard */}
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-medium text-gray-900">
              Top Performers
              {period !== 'all' && (
                <span className="ml-2 text-sm text-gray-500">
                  ({period === 'daily' ? 'Today' : 'This Week'})
                </span>
              )}
            </h3>
            <div className="text-sm text-gray-600">
              {leaderboard.length} participants
            </div>
          </div>

          {leaderboard.length > 0 ? (
            <div className="overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Rank
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Participant
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Score
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Time Taken
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {leaderboard.map((entry, index) => (
                    <tr
                      key={entry._id}
                      className={`${
                        user && entry.user._id === user._id
                          ? 'bg-primary-50 border-l-4 border-primary-500'
                          : ''
                      } hover:bg-gray-50`}
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium ${getRankColor(index + 1)}`}>
                            {getRankBadge(index + 1)}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center">
                            {entry.user.photo ? (
                              <img className="h-10 w-10 rounded-full" src={entry.user.photo} alt={entry.user.name} />
                            ) : (
                              <span className="text-sm font-medium text-primary-600">
                                {entry.user.name.charAt(0).toUpperCase()}
                              </span>
                            )}
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {entry.user.name}
                              {user && entry.user._id === user._id && (
                                <span className="ml-2 text-xs text-primary-600">(You)</span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{entry.score}%</div>
                        <div className="w-20 bg-gray-200 rounded-full h-2 mt-1">
                          <div 
                            className="bg-primary-600 h-2 rounded-full"
                            style={{ width: `${entry.score}%` }}
                          ></div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {entry.timeTaken ? formatTime(entry.timeTaken) : 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {entry.date ? new Date(entry.date).toLocaleDateString() : new Date(entry.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12">
              <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
              <h3 className="mt-2 text-sm font-medium text-gray-900">No participants yet</h3>
              <p className="mt-1 text-sm text-gray-500">
                Be the first to take this test and appear on the leaderboard!
              </p>
            </div>
          )}
        </div>

        {/* Stats */}
        {leaderboard.length > 0 && (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="card text-center">
              <div className="text-2xl font-bold text-gray-900">
                {leaderboard.length}
              </div>
              <div className="text-sm text-gray-600">Total Participants</div>
            </div>
            <div className="card text-center">
              <div className="text-2xl font-bold text-gray-900">
                {Math.round(leaderboard.reduce((sum, entry) => sum + entry.score, 0) / leaderboard.length)}%
              </div>
              <div className="text-sm text-gray-600">Average Score</div>
            </div>
            <div className="card text-center">
              <div className="text-2xl font-bold text-gray-900">
                {leaderboard[0]?.score}%
              </div>
              <div className="text-sm text-gray-600">Highest Score</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Leaderboard;
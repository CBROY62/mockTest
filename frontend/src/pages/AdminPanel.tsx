import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { adminAPI, testsAPI } from '../services/api';
import { User, Test, Payment, Question } from '../types';
import Navbar from '../components/Navbar';
import Loader from '../components/Loader';
import TargetExamList from '../components/TargetExamList';
import TestForm from '../components/TestForm';
import BulkTestForm from '../components/BulkTestForm';
import TestQuestionManager from '../components/TestQuestionManager';
import AdminChangePasswordModal from '../components/AdminChangePasswordModal';

interface AdminStats {
  totalUsers: number; 
  totalTests: number;
  totalAttempts: number;
  totalPayments: number;
  recentUsers: number;
  recentAttempts: number;
  totalRevenue: number;
  averageScore: number;
}

const AdminPanel: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'users' | 'tests' | 'questions' | 'payments' | 'target-exams'>('dashboard');
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [tests, setTests] = useState<Test[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [showQuestionForm, setShowQuestionForm] = useState(false);
  const [showBulkUpload, setShowBulkUpload] = useState(false);
  const [bulkQuestions, setBulkQuestions] = useState('');
  const [showTestForm, setShowTestForm] = useState(false);
  const [showBulkTestForm, setShowBulkTestForm] = useState(false);
  const [editingTest, setEditingTest] = useState<Test | null>(null);
  const [managingTestQuestions, setManagingTestQuestions] = useState<string | null>(null);
  const [showChangePassword, setShowChangePassword] = useState<{ userId: string; userName: string } | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsResponse, usersResponse, testsResponse, questionsResponse, paymentsResponse] = await Promise.all([
          adminAPI.getStats(),
          adminAPI.getUsers(),
          adminAPI.getTests(),
          adminAPI.getQuestions(),
          adminAPI.getPayments()
        ]);

        setStats(statsResponse.data?.data || null);
        setUsers(usersResponse.data?.data || []);
        setTests(testsResponse.data?.data || []);
        setQuestions(questionsResponse.data?.data || []);
        setPayments(paymentsResponse.data?.data || []);
      } catch (error) {
        console.error('Failed to load admin data:', error);
        toast.error('Failed to load admin data');
        // Set empty arrays to prevent map errors
        setUsers([]);
        setTests([]);
        setQuestions([]);
        setPayments([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleUpdateUser = async (userId: string, userData: Partial<User>) => {
    try {
      await adminAPI.updateUser(userId, userData);
      toast.success('User updated successfully');
      
      // Update local state
      setUsers(users.map(user => 
        user._id === userId ? { ...user, ...userData } : user
      ));
      setEditingUser(null);
    } catch (error) {
      toast.error('Failed to update user');
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;

    try {
      await adminAPI.deleteUser(userId);
      toast.success('User deleted successfully');
      setUsers(users.filter(user => user._id !== userId));
    } catch (error) {
      toast.error('Failed to delete user');
    }
  };

  const handleCreateQuestion = async (questionData: Partial<Question>) => {
    try {
      const response = await adminAPI.createQuestion(questionData);
      toast.success('Question created successfully');
      setQuestions([response.data?.data, ...questions]);
      setShowQuestionForm(false);
    } catch (error) {
      toast.error('Failed to create question');
    }
  };

  const handleUpdateQuestion = async (questionId: string, questionData: Partial<Question>) => {
    try {
      await adminAPI.updateQuestion(questionId, questionData);
      toast.success('Question updated successfully');
      
      // Update local state
      setQuestions(questions.map(q => 
        q._id === questionId ? { ...q, ...questionData } : q
      ));
      setEditingQuestion(null);
    } catch (error) {
      toast.error('Failed to update question');
    }
  };

  const handleDeleteQuestion = async (questionId: string) => {
    if (!window.confirm('Are you sure you want to delete this question?')) return;

    try {
      await adminAPI.deleteQuestion(questionId);
      toast.success('Question deleted successfully');
      setQuestions(questions.filter(q => q._id !== questionId));
    } catch (error) {
      toast.error('Failed to delete question');
    }
  };

  const handleDeleteTest = async (testId: string) => {
    if (!window.confirm('Are you sure you want to delete this test?')) return;

    try {
      await adminAPI.deleteTest(testId);
      toast.success('Test deleted successfully');
      setTests(tests.filter(test => test._id !== testId));
    } catch (error) {
      toast.error('Failed to delete test');
    }
  };

  const handleBulkUpload = async () => {
    try {
      const questionsData = JSON.parse(bulkQuestions);
      if (!Array.isArray(questionsData)) {
        toast.error('Invalid JSON format. Expected an array of questions.');
        return;
      }

      const response = await adminAPI.bulkUploadQuestions({ questions: questionsData });
      toast.success(response.data?.message || 'Questions uploaded successfully');
      setQuestions([...response.data?.data, ...questions]);
      setShowBulkUpload(false);
      setBulkQuestions('');
    } catch (error) {
      toast.error('Failed to upload questions. Please check the JSON format.');
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount);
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

  // Ensure arrays are safe to map over
  const safeUsers = users || [];
  const safeTests = tests || [];
  const safeQuestions = questions || [];
  const safePayments = payments || [];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Admin Panel</h1>
          <p className="mt-2 text-gray-600">
            Manage users, tests, questions, and view platform statistics
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="border-b border-gray-200 mb-8">
          <nav className="-mb-px flex space-x-8">
            {[
              { id: 'dashboard', name: 'Dashboard', icon: '📊' },
              { id: 'users', name: 'Users', icon: '👥' },
              { id: 'tests', name: 'Tests', icon: '📝' },
              { id: 'questions', name: 'Questions', icon: '❓' },
              { id: 'payments', name: 'Payments', icon: '💰' },
              { id: 'target-exams', name: 'Target Exams', icon: '🎯' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <span className="mr-2">{tab.icon}</span>
                {tab.name}
              </button>
            ))}
          </nav>
        </div>

        {/* Dashboard Tab */}
        {activeTab === 'dashboard' && stats && (
          <div className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="card">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="h-8 w-8 bg-blue-100 rounded-lg flex items-center justify-center">
                      <svg className="h-5 w-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                      </svg>
                    </div>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Total Users</p>
                    <p className="text-2xl font-semibold text-gray-900">{stats.totalUsers}</p>
                  </div>
                </div>
              </div>

              <div className="card">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="h-8 w-8 bg-green-100 rounded-lg flex items-center justify-center">
                      <svg className="h-5 w-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Total Tests</p>
                    <p className="text-2xl font-semibold text-gray-900">{stats.totalTests}</p>
                  </div>
                </div>
              </div>

              <div className="card">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="h-8 w-8 bg-yellow-100 rounded-lg flex items-center justify-center">
                      <svg className="h-5 w-5 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                      </svg>
                    </div>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Total Attempts</p>
                    <p className="text-2xl font-semibold text-gray-900">{stats.totalAttempts}</p>
                  </div>
                </div>
              </div>

              <div className="card">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="h-8 w-8 bg-purple-100 rounded-lg flex items-center justify-center">
                      <svg className="h-5 w-5 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                      </svg>
                    </div>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Total Revenue</p>
                    <p className="text-2xl font-semibold text-gray-900">{formatCurrency(stats.totalRevenue)}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Additional Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="card">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Activity</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">New Users (7 days)</span>
                    <span className="font-medium">{stats.recentUsers}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">New Attempts (7 days)</span>
                    <span className="font-medium">{stats.recentAttempts}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Average Score</span>
                    <span className="font-medium">{stats.averageScore}%</span>
                  </div>
                </div>
              </div>

              <div className="card">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
                <div className="space-y-3">
                  <button
                    onClick={() => setActiveTab('users')}
                    className="w-full btn-secondary text-left"
                  >
                    Manage Users
                  </button>
                  <button
                    onClick={() => setActiveTab('tests')}
                    className="w-full btn-secondary text-left"
                  >
                    Manage Tests
                  </button>
                  <button
                    onClick={() => setActiveTab('questions')}
                    className="w-full btn-secondary text-left"
                  >
                    Manage Questions
                  </button>
                </div>
              </div>

              <div className="card">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Platform Health</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Active Tests</span>
                    <span className="font-medium text-green-600">{safeTests.filter(t => t.isActive).length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Total Questions</span>
                    <span className="font-medium">{safeQuestions.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Paid Tests</span>
                    <span className="font-medium">{safeTests.filter(t => t.type === 'Paid').length}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="card">
            <h3 className="text-lg font-medium text-gray-900 mb-6">User Management</h3>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      User
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Contact
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Target Exam
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Role
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {safeUsers.map((user) => (
                    <tr key={user._id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center">
                            {user.photo ? (
                              <img className="h-10 w-10 rounded-full" src={user.photo} alt={user.name} />
                            ) : (
                              <span className="text-sm font-medium text-primary-600">
                                {user.name?.charAt(0)?.toUpperCase() || 'U'}
                              </span>
                            )}
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">{user.name}</div>
                            <div className="text-sm text-gray-500">ID: {user._id?.slice(-6) || 'Unknown'}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{user.mobile}</div>
                        {user.email && <div className="text-sm text-gray-500">{user.email}</div>}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {user.targetExam || 'Not set'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                          user.role === 'admin' ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'
                        }`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                          user.isBlocked ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
                        }`}>
                          {user.isBlocked ? 'Blocked' : 'Active'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button
                          onClick={() => setEditingUser(user)}
                          className="text-primary-600 hover:text-primary-900 mr-3"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => setShowChangePassword({ userId: user._id, userName: user.name })}
                          className="text-blue-600 hover:text-blue-900 mr-3"
                        >
                          Change Password
                        </button>
                        <button
                          onClick={() => handleDeleteUser(user._id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tests Tab */}
        {activeTab === 'tests' && (
          <div className="card">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-medium text-gray-900">Test Management</h3>
              <div className="space-x-3">
                <button
                  onClick={() => setShowBulkTestForm(true)}
                  className="btn-secondary"
                >
                  Bulk Create Tests
                </button>
                <button
                  onClick={() => {
                    setEditingTest(null);
                    setShowTestForm(true);
                  }}
                  className="btn-primary"
                >
                  Add New Test
                </button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Test
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Details
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Type
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {safeTests.map((test) => (
                    <tr key={test._id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">{test.title}</div>
                          <div className="text-sm text-gray-500">{test.subject}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{test.examType}</div>
                        <div className="text-sm text-gray-500">{test.duration} min • {test.questions?.length || 0} questions</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center space-x-2">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                            test.type === 'Free' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'
                          }`}>
                            {test.type}
                          </span>
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                            test.level === 'easy' ? 'bg-green-100 text-green-800' :
                            test.level === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {test.level}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                          test.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                        }`}>
                          {test.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button 
                          onClick={() => {
                            setEditingTest(test);
                            setShowTestForm(true);
                          }}
                          className="text-primary-600 hover:text-primary-900 mr-3"
                        >
                          Edit
                        </button>
                        <button 
                          onClick={() => setManagingTestQuestions(test._id)}
                          className="text-blue-600 hover:text-blue-900 mr-3"
                        >
                          Manage Questions
                        </button>
                        <button 
                          onClick={() => handleDeleteTest(test._id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {safeTests.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  No tests found. Create one to get started.
                </div>
              )}
            </div>
          </div>
        )}

        {/* Questions Tab */}
        {activeTab === 'questions' && (
          <div className="card">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-medium text-gray-900">Question Management</h3>
              <div className="space-x-3">
                <button
                  onClick={() => setShowBulkUpload(true)}
                  className="btn-secondary"
                >
                  Bulk Upload
                </button>
                <button
                  onClick={() => setShowQuestionForm(true)}
                  className="btn-primary"
                >
                  Add Question
                </button>
              </div>
            </div>
            
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Question
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Subject
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Level
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Options
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {safeQuestions.map((question) => (
                    <tr key={question._id}>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900 max-w-md">
                          {question.questionText}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {question.subject}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                          question.level === 'easy' ? 'bg-green-100 text-green-800' :
                          question.level === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {question.level}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {question.options?.length || 0} options
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button
                          onClick={() => setEditingQuestion(question)}
                          className="text-primary-600 hover:text-primary-900 mr-3"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteQuestion(question._id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Target Exams Tab */}
        {activeTab === 'target-exams' && (
          <div className="card">
            <TargetExamList />
          </div>
        )}

        {/* Payments Tab */}
        {activeTab === 'payments' && (
          <div className="card">
            <h3 className="text-lg font-medium text-gray-900 mb-6">Payment History</h3>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Transaction
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      User
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Test
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Amount
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {safePayments.map((payment) => (
                    <tr key={payment._id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {payment.razorpayOrderId || 'N/A'}
                        </div>
                        <div className="text-sm text-gray-500">ID: {payment._id?.slice(-6) || 'Unknown'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {typeof payment.user === 'object' ? payment.user.name : 'Unknown'}
                        </div>
                        <div className="text-sm text-gray-500">
                          {typeof payment.user === 'object' ? payment.user.mobile : 'N/A'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {typeof payment.test === 'object' ? payment.test.title : 'Unknown Test'}
                        </div>
                        <div className="text-sm text-gray-500">
                          {typeof payment.test === 'object' ? payment.test.subject : 'N/A'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatCurrency(payment.amount)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                          payment.status === 'paid' ? 'bg-green-100 text-green-800' :
                          payment.status === 'failed' ? 'bg-red-100 text-red-800' :
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {payment.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(payment.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* User Edit Modal */}
        {editingUser && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
              <div className="mt-3">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Edit User</h3>
                <form onSubmit={(e) => {
                  e.preventDefault();
                  const formData = new FormData(e.currentTarget);
                  handleUpdateUser(editingUser._id, {
                    name: formData.get('name') as string,
                    email: formData.get('email') as string,
                    targetExam: formData.get('targetExam') as string,
                    role: formData.get('role') as 'user' | 'admin',
                    isBlocked: formData.get('isBlocked') === 'true'
                  });
                }}>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Name</label>
                      <input
                        type="text"
                        name="name"
                        defaultValue={editingUser.name}
                        className="input-field"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Email</label>
                      <input
                        type="email"
                        name="email"
                        defaultValue={editingUser.email || ''}
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Target Exam</label>
                      <input
                        type="text"
                        name="targetExam"
                        defaultValue={editingUser.targetExam || ''}
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Role</label>
                      <select name="role" defaultValue={editingUser.role} className="input-field">
                        <option value="user">User</option>
                        <option value="admin">Admin</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Status</label>
                      <select name="isBlocked" defaultValue={(editingUser.isBlocked || false).toString()} className="input-field">
                        <option value="false">Active</option>
                        <option value="true">Blocked</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex justify-end space-x-3 mt-6">
                    <button
                      type="button"
                      onClick={() => setEditingUser(null)}
                      className="btn-secondary"
                    >
                      Cancel
                    </button>
                    <button type="submit" className="btn-primary">
                      Save Changes
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Question Form Modal */}
        {showQuestionForm && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-10 mx-auto p-5 border w-full max-w-2xl shadow-lg rounded-md bg-white">
              <div className="mt-3">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Add New Question</h3>
                <form onSubmit={(e) => {
                  e.preventDefault();
                  const formData = new FormData(e.currentTarget);
                  const options = [
                    formData.get('option1') as string,
                    formData.get('option2') as string,
                    formData.get('option3') as string,
                    formData.get('option4') as string
                  ].filter(Boolean);
                  
                  handleCreateQuestion({
                    questionText: formData.get('questionText') as string,
                    options,
                    correctOption: parseInt(formData.get('correctOption') as string),
                    explanation: formData.get('explanation') as string,
                    subject: formData.get('subject') as string,
                    level: formData.get('level') as 'easy' | 'medium' | 'hard'
                  });
                }}>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Question Text</label>
                      <textarea
                        name="questionText"
                        rows={3}
                        className="input-field"
                        required
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Subject</label>
                        <input
                          type="text"
                          name="subject"
                          className="input-field"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Level</label>
                        <select name="level" className="input-field" required>
                          <option value="easy">Easy</option>
                          <option value="medium">Medium</option>
                          <option value="hard">Hard</option>
                        </select>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-700">Options</label>
                      <input
                        type="text"
                        name="option1"
                        placeholder="Option 1"
                        className="input-field"
                        required
                      />
                      <input
                        type="text"
                        name="option2"
                        placeholder="Option 2"
                        className="input-field"
                        required
                      />
                      <input
                        type="text"
                        name="option3"
                        placeholder="Option 3"
                        className="input-field"
                        required
                      />
                      <input
                        type="text"
                        name="option4"
                        placeholder="Option 4"
                        className="input-field"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Correct Option (1-4)</label>
                      <input
                        type="number"
                        name="correctOption"
                        min="1"
                        max="4"
                        className="input-field"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Explanation</label>
                      <textarea
                        name="explanation"
                        rows={2}
                        className="input-field"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end space-x-3 mt-6">
                    <button
                      type="button"
                      onClick={() => setShowQuestionForm(false)}
                      className="btn-secondary"
                    >
                      Cancel
                    </button>
                    <button type="submit" className="btn-primary">
                      Add Question
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Bulk Upload Modal */}
        {showBulkUpload && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-10 mx-auto p-5 border w-full max-w-4xl shadow-lg rounded-md bg-white">
              <div className="mt-3">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Bulk Upload Questions</h3>
                <div className="mb-4">
                  <p className="text-sm text-gray-600 mb-2">
                    Upload questions in JSON format. Each question should have:
                  </p>
                  <pre className="bg-gray-100 p-3 rounded text-xs">
{`{
  "questionText": "Your question here?",
  "options": ["Option 1", "Option 2", "Option 3", "Option 4"],
  "correctOption": 1,
  "explanation": "Explanation here",
  "subject": "Subject name",
  "level": "easy|medium|hard"
}`}
                  </pre>
                </div>
                <textarea
                  value={bulkQuestions}
                  onChange={(e) => setBulkQuestions(e.target.value)}
                  placeholder="Paste your JSON array of questions here..."
                  rows={15}
                  className="w-full border border-gray-300 rounded-md p-3 font-mono text-sm"
                />
                <div className="flex justify-end space-x-3 mt-6">
                  <button
                    onClick={() => {
                      setShowBulkUpload(false);
                      setBulkQuestions('');
                    }}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleBulkUpload}
                    className="btn-primary"
                  >
                    Upload Questions
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Test Form Modal */}
        {showTestForm && (
          <TestForm
            test={editingTest}
            onSave={() => {
              setShowTestForm(false);
              setEditingTest(null);
              // Refresh tests data
              adminAPI.getTests().then(response => {
                setTests(response.data?.data || []);
              });
            }}
            onCancel={() => {
              setShowTestForm(false);
              setEditingTest(null);
            }}
          />
        )}

        {/* Bulk Test Form Modal */}
        {showBulkTestForm && (
          <BulkTestForm
            onSave={() => {
              setShowBulkTestForm(false);
              // Refresh tests data
              adminAPI.getTests().then(response => {
                setTests(response.data?.data || []);
              });
            }}
            onCancel={() => {
              setShowBulkTestForm(false);
            }}
          />
        )}

        {/* Test Question Manager Modal */}
        {managingTestQuestions && (
          <TestQuestionManager
            testId={managingTestQuestions}
            onClose={() => setManagingTestQuestions(null)}
            onSave={() => {
              setManagingTestQuestions(null);
              // Refresh tests data
              adminAPI.getTests().then(response => {
                setTests(response.data?.data || []);
              });
            }}
          />
        )}

        {/* Admin Change Password Modal */}
        {showChangePassword && (
          <AdminChangePasswordModal
            userId={showChangePassword.userId}
            userName={showChangePassword.userName}
            onClose={() => setShowChangePassword(null)}
            onSuccess={() => {
              setShowChangePassword(null);
              toast.success('Password changed successfully');
            }}
          />
        )}
      </div>
    </div>
  );
};

export default AdminPanel;
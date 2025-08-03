import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { testsAPI, targetExamsAPI } from '../services/api';
import { Test, TargetExam } from '../types';
import { useAuth } from '../contexts/AuthContext';
import Navbar from '../components/Navbar';
import Loader from '../components/Loader';

interface Filters {
  examType: string;
  subject: string;
  level: string;
  type: string;
  duration: string;
  targetExam: string | undefined;
}

const TestList: React.FC = () => {
  const [tests, setTests] = useState<Test[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const { user } = useAuth();
  const [filters, setFilters] = useState<Filters>({
    examType: '',
    subject: '',
    level: '',
    type: '',
    duration: '',
    targetExam: ''
  });
  const [targetExams, setTargetExams] = useState<TargetExam[]>([]);
  const [availableFilters, setAvailableFilters] = useState({
    examTypes: [] as string[],
    subjects: [] as string[],
    levels: [] as string[],
    types: [] as string[],
    targetExams: [] as TargetExam[]
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // If user has a target exam set, automatically filter by it
        setFilters(prev => ({
          ...prev,
          targetExam: user?.targetExam
        }));
        
        // Fetch tests, filters, and target exams in parallel
        const [testsResponse, filtersResponse, targetExamsResponse] = await Promise.all([
          testsAPI.getAll({
            targetExam: user?.targetExam || ''
          }),
          testsAPI.getFilters(),
          targetExamsAPI.getAll()
        ]);
        
        // Handle new API response format: { success: true, data: [...] }
        const allTests = testsResponse.data?.data || testsResponse.data || [];
        setTests(allTests);
        
        // Handle new API response format: { success: true, data: [...] }
        const allTargetExams = targetExamsResponse.data?.data || targetExamsResponse.data || [];
        setTargetExams(allTargetExams);
        
        // Get filter options from the API response if available
        const filtersData = filtersResponse.data?.data || filtersResponse.data;
        if (filtersData) {
          setAvailableFilters({
            examTypes: filtersData.examTypes || [],
            subjects: filtersData.subjects || [],
            levels: filtersData.levels || [],
            types: filtersData.types || [],
            targetExams: filtersData.targetExams || allTargetExams
          });
        } else {
          // Fallback to extracting from tests if API doesn't provide filters
          const examTypes: string[] = Array.from(new Set(allTests.map((test: Test) => test.examType).filter(Boolean)));
          const subjects: string[] = Array.from(new Set(allTests.map((test: Test) => test.subject).filter(Boolean)));
          const levels: string[] = Array.from(new Set(allTests.map((test: Test) => test.level).filter(Boolean)));
          const types: string[] = Array.from(new Set(allTests.map((test: Test) => test.type).filter(Boolean)));
          
          setAvailableFilters({
            examTypes,
            subjects,
            levels,
            types,
            targetExams: allTargetExams
          });
        }
      } catch (error) {
        console.error('Failed to load tests:', error);
        toast.error('Failed to load tests');
        setTests([]);
        setAvailableFilters({
          examTypes: [],
          subjects: [],
          levels: [],
          types: [],
          targetExams: []
        });
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  const filteredTests = (tests || []).filter(test => {
    const matchesSearch = test.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         test.subject.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilters = 
      (filters.examType === '' || test.examType === filters.examType) &&
      (filters.subject === '' || test.subject === filters.subject) &&
      (filters.level === '' || test.level === filters.level) &&
      (filters.type === '' || test.type === filters.type) &&
      (filters.duration === '' || test.duration.toString() === filters.duration) &&
      (filters.targetExam === '' || 
        (test.targetExam && 
          (typeof test.targetExam === 'string' ? 
            test.targetExam === filters.targetExam : 
            (test.targetExam as TargetExam)._id === filters.targetExam)));

    return matchesSearch && matchesFilters;
  });

  const handleFilterChange = async (key: keyof Filters, value: string) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    
    try {
      setLoading(true);
      // Fetch tests with the updated filters
      const testsResponse = await testsAPI.getAll({
        examType: newFilters.examType,
        subject: newFilters.subject,
        level: newFilters.level,
        type: newFilters.type,
        targetExam: newFilters.targetExam
      });
      
      // Handle new API response format: { success: true, data: [...] }
      setTests(testsResponse.data?.data || testsResponse.data || []);
    } catch (error) {
      console.error('Failed to load filtered tests:', error);
      toast.error('Failed to apply filters');
    } finally {
      setLoading(false);
    }
  };

  const clearFilters = async () => {
    const emptyFilters = {
      examType: '',
      subject: '',
      level: '',
      type: '',
      duration: '',
      targetExam: ''
    };
    
    setFilters(emptyFilters);
    setSearchTerm('');
    
    try {
      setLoading(true);
      // Fetch all tests without filters
      const testsResponse = await testsAPI.getAll();
      // Handle new API response format: { success: true, data: [...] }
      setTests(testsResponse.data?.data || testsResponse.data || []);
    } catch (error) {
      console.error('Failed to clear filters:', error);
      toast.error('Failed to clear filters');
    } finally {
      setLoading(false);
    }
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

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Mock Tests</h1>
          <p className="mt-2 text-gray-600">
            Browse and take mock tests to improve your skills
          </p>
        </div>

        {/* Search and Filters */}
        <div className="card mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
            {/* Search */}
            <div className="lg:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Search Tests
              </label>
              <input
                type="text"
                placeholder="Search by title or subject..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field"
              />
            </div>

            {/* Target Exam Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Target Exam
              </label>
              <select
                value={filters.targetExam}
                onChange={(e) => handleFilterChange('targetExam', e.target.value)}
                className="input-field"
              >
                <option value="">All Target Exams</option>
                {(availableFilters.targetExams || []).map(targetExam => (
                  <option key={targetExam._id} value={targetExam._id}>{targetExam.name}</option>
                ))}
              </select>
            </div>

            {/* Exam Type Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Exam Type
              </label>
              <select
                value={filters.examType}
                onChange={(e) => handleFilterChange('examType', e.target.value)}
                className="input-field"
              >
                <option value="">All Types</option>
                {(availableFilters.examTypes || []).map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>

            {/* Subject Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Subject
              </label>
              <select
                value={filters.subject}
                onChange={(e) => handleFilterChange('subject', e.target.value)}
                className="input-field"
              >
                <option value="">All Subjects</option>
                {(availableFilters.subjects || []).map(subject => (
                  <option key={subject} value={subject}>{subject}</option>
                ))}
              </select>
            </div>

            {/* Level Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Difficulty
              </label>
              <select
                value={filters.level}
                onChange={(e) => handleFilterChange('level', e.target.value)}
                className="input-field"
              >
                <option value="">All Levels</option>
                {(availableFilters.levels || []).map(level => (
                  <option key={level} value={level}>{level}</option>
                ))}
              </select>
            </div>

            {/* Type Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Type
              </label>
              <select
                value={filters.type}
                onChange={(e) => handleFilterChange('type', e.target.value)}
                className="input-field"
              >
                <option value="">All Types</option>
                {(availableFilters.types || []).map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Clear Filters */}
          <div className="mt-4 flex justify-end">
            <button
              onClick={clearFilters}
              className="text-sm text-gray-600 hover:text-gray-800"
            >
              Clear All Filters
            </button>
          </div>
        </div>

        {/* Results Count */}
        <div className="mb-6">
          <p className="text-gray-600">
            Showing {filteredTests.length} of {tests.length} tests
          </p>
        </div>

        {/* Tests Grid */}
        {filteredTests.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTests.map((test) => (
              <div key={test._id} className="card hover:shadow-lg transition-shadow">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-medium text-gray-900">{test.title}</h3>
                    <p className="text-gray-600">{test.subject}</p>
                  </div>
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
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Exam Type:</span>
                    <span className="font-medium">{test.examType}</span>
                  </div>
                  {test.targetExam && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Target Exam:</span>
                      <span className="font-medium">
                        {typeof test.targetExam === 'string' ? 
                          targetExams.find(te => te._id === test.targetExam)?.name : 
                          (test.targetExam as TargetExam).name}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Duration:</span>
                    <span className="font-medium">{test.duration} minutes</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Questions:</span>
                    <span className="font-medium">{test.questions?.length || 0}</span>
                  </div>
                  {test.type === 'Paid' && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Price:</span>
                      <span className="font-medium text-green-600">₹{test.price}</span>
                    </div>
                  )}
                </div>

                <div className="flex space-x-3">
                  {test.type === 'Free' ? (
                    <Link
                      to={`/test/${test._id}`}
                      className="flex-1 btn-primary text-center"
                    >
                      Start Test
                    </Link>
                  ) : (
                    <button className="flex-1 btn-secondary">
                      Buy Now
                    </button>
                  )}
                  <Link
                    to={`/leaderboard/${test._id}`}
                    className="px-3 py-2 text-sm text-gray-600 hover:text-gray-800 border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    Leaderboard
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <h3 className="mt-2 text-sm font-medium text-gray-900">No tests found</h3>
            <p className="mt-1 text-sm text-gray-500">
              Try adjusting your search or filters to find more tests.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TestList;
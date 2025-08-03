import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { adminAPI } from '../services/api';
import { Question, Test } from '../types';
import Loader from './Loader';

interface TestQuestionManagerProps {
  testId: string;
  onClose: () => void;
  onSave: () => void;
}

const TestQuestionManager: React.FC<TestQuestionManagerProps> = ({ testId, onClose, onSave }) => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [test, setTest] = useState<Test | null>(null);
  const [allQuestions, setAllQuestions] = useState<Question[]>([]);
  const [selectedQuestions, setSelectedQuestions] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterSubject, setFilterSubject] = useState('');
  const [filterLevel, setFilterLevel] = useState('');
  const [showInstructions, setShowInstructions] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // Fetch the test details and all available questions in parallel
        const [testResponse, questionsResponse] = await Promise.all([
          adminAPI.getTests().then(res => res.data?.data.find((t: Test) => t._id === testId)),
          adminAPI.getQuestions()
        ]);

        if (testResponse) {
          setTest(testResponse);
          // Initialize selected questions with the ones already in the test
          const questionIds = testResponse.questions.map((q: Question | string) => 
            typeof q === 'string' ? q : q._id
          );
          setSelectedQuestions(questionIds);
        }

        setAllQuestions(questionsResponse.data?.data || []);
      } catch (error) {
        console.error('Failed to load data:', error);
        toast.error('Failed to load questions');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [testId]);

  const handleSave = async () => {
    if (!test) return;
    
    try {
      setSaving(true);
      await adminAPI.updateTest(testId, { questions: selectedQuestions });
      toast.success('Test questions updated successfully');
      onSave();
    } catch (error) {
      console.error('Failed to update test questions:', error);
      toast.error('Failed to update test questions');
    } finally {
      setSaving(false);
    }
  };

  const toggleQuestionSelection = (questionId: string) => {
    setSelectedQuestions(prev => {
      if (prev.includes(questionId)) {
        return prev.filter(id => id !== questionId);
      } else {
        return [...prev, questionId];
      }
    });
  };

  const selectAllQuestions = () => {
    setSelectedQuestions(filteredQuestions.map(q => q._id));
  };

  const deselectAllQuestions = () => {
    setSelectedQuestions([]);
  };

  const selectQuestionsByLevel = (level: string) => {
    const levelQuestions = filteredQuestions
      .filter(q => q.level === level)
      .map(q => q._id);
    setSelectedQuestions(prev => Array.from(new Set([...prev, ...levelQuestions])));
  };

  const selectQuestionsBySubject = (subject: string) => {
    const subjectQuestions = filteredQuestions
      .filter(q => q.subject === subject)
      .map(q => q._id);
    setSelectedQuestions(prev => Array.from(new Set([...prev, ...subjectQuestions])));
  };

  // Get unique subjects for filtering
  const subjects = Array.from(new Set(allQuestions.map(q => q.subject)));

  // Filter questions based on search term and filters
  const filteredQuestions = allQuestions.filter(question => {
    const matchesSearch = question.questionText.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSubject = filterSubject ? question.subject === filterSubject : true;
    const matchesLevel = filterLevel ? question.level === filterLevel : true;
    return matchesSearch && matchesSubject && matchesLevel;
  });

  if (loading) {
    return (
      <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
        <div className="relative top-10 mx-auto p-5 border w-full max-w-4xl shadow-lg rounded-md bg-white">
          <div className="flex items-center justify-center h-64">
            <Loader size="lg" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-10 mx-auto p-5 border w-full max-w-6xl shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-medium text-gray-900">
              Manage Questions for {test?.title}
            </h3>
            <div className="text-sm text-gray-500">
              {selectedQuestions.length} questions selected
            </div>
          </div>

          {/* Instructions Panel */}
          {showInstructions && (
            <div className="bg-blue-50 border border-blue-200 rounded-md p-4 mb-6">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="text-sm font-medium text-blue-900 mb-2">Question Management Guide</h4>
                  <ul className="text-sm text-blue-800 space-y-1">
                    <li>• <strong>Search & Filter:</strong> Use the search bar and filters to find relevant questions</li>
                    <li>• <strong>Bulk Selection:</strong> Use "Select All" or filter-specific selection buttons</li>
                    <li>• <strong>Question Types:</strong> Mix different difficulty levels and subjects for better test coverage</li>
                    <li>• <strong>Recommended:</strong> Include 10-50 questions per test for optimal user experience</li>
                    <li>• <strong>Save:</strong> Click "Save Changes" to update the test with selected questions</li>
                  </ul>
                </div>
                <button
                  onClick={() => setShowInstructions(false)}
                  className="text-blue-600 hover:text-blue-800 text-sm"
                >
                  Hide
                </button>
              </div>
            </div>
          )}

          {/* Search and Filters */}
          <div className="mb-6 grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <input
                type="text"
                placeholder="Search questions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <select
                value={filterSubject}
                onChange={(e) => setFilterSubject(e.target.value)}
                className="input-field"
              >
                <option value="">All Subjects</option>
                {subjects.map(subject => (
                  <option key={subject} value={subject}>{subject}</option>
                ))}
              </select>
            </div>
            <div>
              <select
                value={filterLevel}
                onChange={(e) => setFilterLevel(e.target.value)}
                className="input-field"
              >
                <option value="">All Levels</option>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => setShowInstructions(true)}
                className="btn-secondary text-sm"
              >
                Show Guide
              </button>
            </div>
          </div>

          {/* Bulk Selection Controls */}
          <div className="mb-4 flex flex-wrap gap-2">
            <button
              onClick={selectAllQuestions}
              className="btn-secondary text-sm"
            >
              Select All ({filteredQuestions.length})
            </button>
            <button
              onClick={deselectAllQuestions}
              className="btn-secondary text-sm"
            >
              Deselect All
            </button>
            <div className="border-l border-gray-300 mx-2"></div>
            <button
              onClick={() => selectQuestionsByLevel('easy')}
              className="btn-secondary text-sm bg-green-100 text-green-800 hover:bg-green-200"
            >
              Select Easy
            </button>
            <button
              onClick={() => selectQuestionsByLevel('medium')}
              className="btn-secondary text-sm bg-yellow-100 text-yellow-800 hover:bg-yellow-200"
            >
              Select Medium
            </button>
            <button
              onClick={() => selectQuestionsByLevel('hard')}
              className="btn-secondary text-sm bg-red-100 text-red-800 hover:bg-red-200"
            >
              Select Hard
            </button>
            <div className="border-l border-gray-300 mx-2"></div>
            {subjects.slice(0, 3).map(subject => (
              <button
                key={subject}
                onClick={() => selectQuestionsBySubject(subject)}
                className="btn-secondary text-sm"
              >
                Select {subject}
              </button>
            ))}
          </div>

          {/* Questions Table */}
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    <input
                      type="checkbox"
                      checked={filteredQuestions.length > 0 && filteredQuestions.every(q => selectedQuestions.includes(q._id))}
                      onChange={(e) => e.target.checked ? selectAllQuestions() : deselectAllQuestions()}
                      className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                    />
                  </th>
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
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredQuestions.map(question => (
                  <tr key={question._id} className={selectedQuestions.includes(question._id) ? 'bg-primary-50' : ''}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <input
                        type="checkbox"
                        checked={selectedQuestions.includes(question._id)}
                        onChange={() => toggleQuestionSelection(question._id)}
                        className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                      />
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900 max-w-md truncate">
                        {question.questionText}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm text-gray-900">{question.subject}</span>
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
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-500">
                        {question.options.length} options
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredQuestions.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No questions found matching your criteria.
            </div>
          )}

          {/* Summary and Actions */}
          <div className="mt-6 flex justify-between items-center">
            <div className="text-sm text-gray-600">
              <p>Showing {filteredQuestions.length} of {allQuestions.length} total questions</p>
              <p>Selected {selectedQuestions.length} questions for this test</p>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={onClose}
                className="btn-secondary"
                disabled={saving}
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="btn-primary"
              >
                {saving ? <Loader size="sm" /> : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TestQuestionManager;
import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { adminAPI, targetExamsAPI } from '../services/api';
import { Test, TargetExam } from '../types';
import Loader from './Loader';

interface BulkTestFormProps {
  onSave: () => void;
  onCancel: () => void;
}

interface BulkTestData {
  title: string;
  subject: string;
  examType: string;
  duration: number;
  type: 'Free' | 'Paid';
  level: 'easy' | 'medium' | 'hard';
  price?: number;
  targetExam?: string;
  isActive: boolean;
}

const BulkTestForm: React.FC<BulkTestFormProps> = ({ onSave, onCancel }) => {
  const [bulkData, setBulkData] = useState('');
  const [loading, setLoading] = useState(false);
  const [targetExams, setTargetExams] = useState<TargetExam[]>([]);
  const [loadingExams, setLoadingExams] = useState(false);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [previewTests, setPreviewTests] = useState<BulkTestData[]>([]);
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    fetchTargetExams();
  }, []);

  const fetchTargetExams = async () => {
    setLoadingExams(true);
    try {
      const response = await targetExamsAPI.getAll();
      setTargetExams(response.data?.data || response.data || []);
    } catch (error) {
      console.error('Failed to load target exams:', error);
      toast.error('Failed to load target exams');
    } finally {
      setLoadingExams(false);
    }
  };

  const validateBulkData = (data: BulkTestData[]): string[] => {
    const errors: string[] = [];

    data.forEach((test, index) => {
      if (!test.title?.trim()) {
        errors.push(`Test ${index + 1}: Title is required`);
      }
      if (!test.subject?.trim()) {
        errors.push(`Test ${index + 1}: Subject is required`);
      }
      if (!test.examType?.trim()) {
        errors.push(`Test ${index + 1}: Exam type is required`);
      }
      if (!test.duration || test.duration < 1) {
        errors.push(`Test ${index + 1}: Duration must be at least 1 minute`);
      }
      if (test.type === 'Paid' && (!test.price || test.price < 1)) {
        errors.push(`Test ${index + 1}: Price must be at least ₹1 for paid tests`);
      }
      if (test.level && !['easy', 'medium', 'hard'].includes(test.level)) {
        errors.push(`Test ${index + 1}: Level must be easy, medium, or hard`);
      }
      if (test.type && !['Free', 'Paid'].includes(test.type)) {
        errors.push(`Test ${index + 1}: Type must be Free or Paid`);
      }
    });

    return errors;
  };

  const parseBulkData = (): BulkTestData[] | null => {
    try {
      const parsed = JSON.parse(bulkData);
      if (!Array.isArray(parsed)) {
        throw new Error('Data must be an array of test objects');
      }
      return parsed;
    } catch (error) {
      toast.error('Invalid JSON format');
      return null;
    }
  };

  const handlePreview = () => {
    const tests = parseBulkData();
    if (!tests) return;

    const errors = validateBulkData(tests);
    if (errors.length > 0) {
      setValidationErrors(errors);
      toast.error('Please fix validation errors before previewing');
      return;
    }

    setValidationErrors([]);
    setPreviewTests(tests);
    setShowPreview(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const tests = parseBulkData();
    if (!tests) return;

    const errors = validateBulkData(tests);
    if (errors.length > 0) {
      setValidationErrors(errors);
      toast.error('Please fix validation errors');
      return;
    }

    setLoading(true);

    try {
      // Use bulk API endpoint
      const response = await adminAPI.createBulkTests({ tests });
      const result = response.data?.data;

      if (result.successful > 0) {
        toast.success(`Successfully created ${result.successful} test(s)`);
      }
      if (result.failed > 0) {
        toast.error(`Failed to create ${result.failed} test(s)`);
        if (result.errors && result.errors.length > 0) {
          console.error('Bulk creation errors:', result.errors);
        }
      }

      onSave();
    } catch (error: any) {
      console.error('Bulk test creation error:', error);
      const errorMessage = error.response?.data?.message || 'Failed to create tests';
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const getSampleTemplate = () => {
    const template = [
      {
        title: "Sample Test 1",
        subject: "Mathematics",
        examType: "JEE Main",
        duration: 60,
        type: "Free",
        level: "medium",
        isActive: true
      },
      {
        title: "Sample Test 2",
        subject: "Physics",
        examType: "NEET",
        duration: 90,
        type: "Paid",
        level: "hard",
        price: 50,
        isActive: true
      }
    ];
    setBulkData(JSON.stringify(template, null, 2));
  };

  const getTargetExamName = (examId: string) => {
    const exam = targetExams.find(e => e._id === examId);
    return exam ? exam.name : 'Unknown';
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-10 mx-auto p-5 border w-full max-w-4xl shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Bulk Test Creation
          </h3>
          
          <div className="mb-4">
            <div className="flex justify-between items-center mb-2">
              <label className="block text-sm font-medium text-gray-700">
                Test Data (JSON Format)
              </label>
              <button
                type="button"
                onClick={getSampleTemplate}
                className="text-sm text-blue-600 hover:text-blue-800"
              >
                Load Sample Template
              </button>
            </div>
            <textarea
              value={bulkData}
              onChange={(e) => setBulkData(e.target.value)}
              className="w-full h-64 p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Paste your JSON data here..."
            />
          </div>

          {validationErrors.length > 0 && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
              <h4 className="text-sm font-medium text-red-800 mb-2">Validation Errors:</h4>
              <ul className="text-sm text-red-700 space-y-1">
                {validationErrors.map((error, index) => (
                  <li key={index}>• {error}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-md">
            <h4 className="text-sm font-medium text-blue-900 mb-2">JSON Format Guide:</h4>
            <div className="text-sm text-blue-800 space-y-1">
              <p>• Each test should be an object with the following fields:</p>
              <ul className="ml-4 space-y-1">
                <li>• <strong>title</strong> (required): Test title</li>
                <li>• <strong>subject</strong> (required): Subject name</li>
                <li>• <strong>examType</strong> (required): Type of exam (e.g., JEE, NEET)</li>
                <li>• <strong>duration</strong> (required): Duration in minutes</li>
                <li>• <strong>type</strong> (required): "Free" or "Paid"</li>
                <li>• <strong>level</strong> (required): "easy", "medium", or "hard"</li>
                <li>• <strong>price</strong> (optional): Price for paid tests (minimum ₹1)</li>
                <li>• <strong>targetExam</strong> (optional): Target exam ID</li>
                <li>• <strong>isActive</strong> (optional): true/false (default: true)</li>
              </ul>
            </div>
          </div>

          <div className="flex justify-between items-center mb-4">
            <button
              type="button"
              onClick={handlePreview}
              className="btn-secondary"
              disabled={!bulkData.trim()}
            >
              Preview Tests
            </button>
            <div className="space-x-3">
              <button
                type="button"
                onClick={onCancel}
                className="btn-secondary"
                disabled={loading}
              >
                Cancel
              </button>
              <button
                type="submit"
                onClick={handleSubmit}
                disabled={loading || !bulkData.trim()}
                className="btn-primary"
              >
                {loading ? <Loader size="sm" /> : 'Create Tests'}
              </button>
            </div>
          </div>

          {showPreview && previewTests.length > 0 && (
            <div className="mt-6">
              <h4 className="text-lg font-medium text-gray-900 mb-4">Preview ({previewTests.length} tests)</h4>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Title</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Subject</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Duration</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Level</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {previewTests.map((test, index) => (
                      <tr key={index}>
                        <td className="px-4 py-3 text-sm text-gray-900">{test.title}</td>
                        <td className="px-4 py-3 text-sm text-gray-900">{test.subject}</td>
                        <td className="px-4 py-3 text-sm text-gray-900">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                            test.type === 'Free' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'
                          }`}>
                            {test.type}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-900">{test.duration} min</td>
                        <td className="px-4 py-3 text-sm text-gray-900">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                            test.level === 'easy' ? 'bg-green-100 text-green-800' :
                            test.level === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {test.level}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-900">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                            test.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                          }`}>
                            {test.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BulkTestForm; 
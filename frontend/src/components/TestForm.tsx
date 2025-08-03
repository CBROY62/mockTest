import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { adminAPI, targetExamsAPI } from '../services/api';
import { Test, TargetExam } from '../types';
import Loader from './Loader';

interface TestFormProps {
  test?: Test | null;
  onSave: () => void;
  onCancel: () => void;
}

const TestForm: React.FC<TestFormProps> = ({ test, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    title: '',
    subject: '',
    examType: '',
    duration: 60,
    type: 'Free' as 'Free' | 'Paid',
    level: 'medium' as 'easy' | 'medium' | 'hard',
    price: 0,
    targetExam: '',
    isActive: true
  });
  const [loading, setLoading] = useState(false);
  const [targetExams, setTargetExams] = useState<TargetExam[]>([]);
  const [loadingExams, setLoadingExams] = useState(false);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    // If editing, populate form with test data
    if (test) {
      setFormData({
        title: test.title || '',
        subject: test.subject || '',
        examType: test.examType || '',
        duration: test.duration || 60,
        type: test.type || 'Free' as 'Free' | 'Paid',
        level: test.level || 'medium' as 'easy' | 'medium' | 'hard',
        price: test.price || 0,
        targetExam: test.targetExam ? (typeof test.targetExam === 'string' ? test.targetExam : (test.targetExam as TargetExam)._id) : '',
        isActive: test.isActive !== undefined ? test.isActive : true
      });
    }

    // Fetch target exams
    fetchTargetExams();
  }, [test]);

  const fetchTargetExams = async () => {
    setLoadingExams(true);
    try {
      const response = await targetExamsAPI.getAll();
              // Handle new API response format: { success: true, data: [...] }
        setTargetExams(response.data?.data || response.data || []);
    } catch (error) {
      console.error('Failed to load target exams:', error);
      toast.error('Failed to load target exams');
    } finally {
      setLoadingExams(false);
    }
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};

    if (!formData.title.trim()) {
      errors.title = 'Title is required';
    }

    if (!formData.subject.trim()) {
      errors.subject = 'Subject is required';
    }

    if (!formData.examType.trim()) {
      errors.examType = 'Exam type is required';
    }

    if (!formData.duration || formData.duration < 1) {
      errors.duration = 'Duration must be at least 1 minute';
    }

    if (formData.type === 'Paid' && (!formData.price || formData.price < 1)) {
      errors.price = 'Price must be at least ₹1 for paid tests';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type: inputType } = e.target;
    
    // Clear validation error for this field
    if (validationErrors[name]) {
      setValidationErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
    
    // Handle numeric inputs
    if (inputType === 'number') {
      setFormData(prev => ({
        ...prev,
        [name]: value === '' ? '' : Number(value)
      }));
    } else if (name === 'type') {
      // Handle test type field
      setFormData(prev => ({
        ...prev,
        [name]: value as 'Free' | 'Paid'
      }));
      
      // If type changes to Free, reset price to 0
      if (value === 'Free') {
        setFormData(prev => ({
          ...prev,
          price: 0
        }));
      }
    } else if (name === 'level') {
      // Handle level field
      setFormData(prev => ({
        ...prev,
        [name]: value as 'easy' | 'medium' | 'hard'
      }));
    } else if (name === 'isActive') {
      // Handle boolean conversion for isActive
      setFormData(prev => ({
        ...prev,
        [name]: value === 'true'
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error('Please fix the validation errors');
      return;
    }

    setLoading(true);

    try {
      // Create a properly typed test object from formData
      const testData: Partial<Test> = {
        title: formData.title.trim(),
        subject: formData.subject.trim(),
        examType: formData.examType.trim(),
        duration: formData.duration,
        type: formData.type,
        level: formData.level,
        price: formData.price,
        isActive: formData.isActive,
        questions: [] // Initialize with empty questions array
      };
      
      // Only include targetExam if it's not empty
      if (formData.targetExam) {
        testData.targetExam = formData.targetExam;
      }

      if (test) {
        // Update existing test
        await adminAPI.updateTest(test._id, testData);
        toast.success('Test updated successfully');
      } else {
        // Create new test
        const response = await adminAPI.createTest(testData);
        toast.success('Test created successfully');
        
        // If creating a new test, show a message about adding questions
        if (response.data?.data?._id) {
          toast.info('Test created! You can now add questions to this test.');
        }
      }

      onSave();
    } catch (error: any) {
      console.error('Test save error:', error);
      const errorMessage = error.response?.data?.message || 'Failed to save test';
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const getInputClassName = (fieldName: string) => {
    const baseClass = "input-field";
    return validationErrors[fieldName] 
      ? `${baseClass} border-red-500 focus:border-red-500 focus:ring-red-500` 
      : baseClass;
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-10 mx-auto p-5 border w-full max-w-2xl shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            {test ? 'Edit Test' : 'Add New Test'}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
                Title *
              </label>
              <input
                type="text"
                id="title"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                required
                className={getInputClassName('title')}
                placeholder="Enter test title"
              />
              {validationErrors.title && (
                <p className="text-red-500 text-sm mt-1">{validationErrors.title}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-1">
                  Subject *
                </label>
                <input
                  type="text"
                  id="subject"
                  name="subject"
                  value={formData.subject}
                  onChange={handleInputChange}
                  required
                  className={getInputClassName('subject')}
                  placeholder="Enter subject"
                />
                {validationErrors.subject && (
                  <p className="text-red-500 text-sm mt-1">{validationErrors.subject}</p>
                )}
              </div>
              <div>
                <label htmlFor="examType" className="block text-sm font-medium text-gray-700 mb-1">
                  Exam Type *
                </label>
                <input
                  type="text"
                  id="examType"
                  name="examType"
                  value={formData.examType}
                  onChange={handleInputChange}
                  required
                  className={getInputClassName('examType')}
                  placeholder="Enter exam type"
                />
                {validationErrors.examType && (
                  <p className="text-red-500 text-sm mt-1">{validationErrors.examType}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="duration" className="block text-sm font-medium text-gray-700 mb-1">
                  Duration (minutes) *
                </label>
                <input
                  type="number"
                  id="duration"
                  name="duration"
                  value={formData.duration}
                  onChange={handleInputChange}
                  required
                  min="1"
                  className={getInputClassName('duration')}
                  placeholder="Enter duration in minutes"
                />
                {validationErrors.duration && (
                  <p className="text-red-500 text-sm mt-1">{validationErrors.duration}</p>
                )}
              </div>
              <div>
                <label htmlFor="level" className="block text-sm font-medium text-gray-700 mb-1">
                  Difficulty Level *
                </label>
                <select
                  id="level"
                  name="level"
                  value={formData.level}
                  onChange={handleInputChange}
                  required
                  className="input-field"
                >
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="type" className="block text-sm font-medium text-gray-700 mb-1">
                  Test Type *
                </label>
                <select
                  id="type"
                  name="type"
                  value={formData.type}
                  onChange={handleInputChange}
                  required
                  className="input-field"
                >
                  <option value="Free">Free</option>
                  <option value="Paid">Paid</option>
                </select>
              </div>
              {formData.type === 'Paid' && (
                <div>
                  <label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-1">
                    Price (₹) *
                  </label>
                  <input
                    type="number"
                    id="price"
                    name="price"
                    value={formData.price}
                    onChange={handleInputChange}
                    required
                    min="1"
                    className={getInputClassName('price')}
                    placeholder="Enter price"
                  />
                  {validationErrors.price && (
                    <p className="text-red-500 text-sm mt-1">{validationErrors.price}</p>
                  )}
                </div>
              )}
            </div>

            <div>
              <label htmlFor="targetExam" className="block text-sm font-medium text-gray-700 mb-1">
                Target Exam
              </label>
              <select
                id="targetExam"
                name="targetExam"
                value={formData.targetExam}
                onChange={handleInputChange}
                className="input-field"
                disabled={loadingExams}
              >
                <option value="">Select Target Exam (Optional)</option>
                {targetExams.map(exam => (
                  <option key={exam._id} value={exam._id}>{exam.name}</option>
                ))}
              </select>
              {loadingExams && (
                <p className="text-gray-500 text-sm mt-1">Loading target exams...</p>
              )}
            </div>

            <div>
              <label htmlFor="isActive" className="block text-sm font-medium text-gray-700 mb-1">
                Status *
              </label>
              <select
                id="isActive"
                name="isActive"
                value={formData.isActive.toString()}
                onChange={handleInputChange}
                required
                className="input-field"
              >
                <option value="true">Active</option>
                <option value="false">Inactive</option>
              </select>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
              <h4 className="text-sm font-medium text-blue-900 mb-2">Test Creation Flow</h4>
              <ol className="text-sm text-blue-800 space-y-1">
                <li>1. Create the test with basic information (current step)</li>
                <li>2. Add questions to the test using the "Manage Questions" feature</li>
                <li>3. Activate the test when ready for users</li>
              </ol>
            </div>

            <div className="flex justify-end space-x-3 mt-6">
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
                disabled={loading}
                className="btn-primary"
              >
                {loading ? <Loader size="sm" /> : (test ? 'Update Test' : 'Create Test')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default TestForm;
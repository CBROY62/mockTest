import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { targetExamsAPI } from '../services/api';
import { TargetExam } from '../types';
import Loader from './Loader';

const TargetExamList: React.FC = () => {
  const [targetExams, setTargetExams] = useState<TargetExam[]>([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({ name: '', description: '' });
  const [editingExam, setEditingExam] = useState<TargetExam | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [formLoading, setFormLoading] = useState(false);

  useEffect(() => {
    fetchTargetExams();
  }, []);

  const fetchTargetExams = async () => {
    setLoading(true);
    try {
      const response = await targetExamsAPI.getAll();
      setTargetExams(response.data);
    } catch (error) {
      console.error('Failed to load target exams:', error);
      toast.error('Failed to load target exams');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);

    try {
      if (editingExam) {
        // Update existing exam
        await targetExamsAPI.update(editingExam._id, formData);
        toast.success('Target exam updated successfully');
      } else {
        // Create new exam
        await targetExamsAPI.create(formData);
        toast.success('Target exam created successfully');
      }

      // Reset form and refresh data
      setFormData({ name: '', description: '' });
      setEditingExam(null);
      setShowForm(false);
      fetchTargetExams();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save target exam');
    } finally {
      setFormLoading(false);
    }
  };

  const handleEdit = (exam: TargetExam) => {
    setEditingExam(exam);
    setFormData({
      name: exam.name,
      description: exam.description || ''
    });
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this target exam?')) return;

    try {
      await targetExamsAPI.delete(id);
      toast.success('Target exam deleted successfully');
      fetchTargetExams();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete target exam');
    }
  };

  const toggleForm = () => {
    if (showForm) {
      // Reset form when closing
      setFormData({ name: '', description: '' });
      setEditingExam(null);
    }
    setShowForm(!showForm);
  };

  if (loading && targetExams.length === 0) {
    return <div className="flex justify-center p-8"><Loader size="lg" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-medium text-gray-900">Target Exams</h3>
        <button
          onClick={toggleForm}
          className="btn-primary text-sm px-4 py-2"
        >
          {showForm ? 'Cancel' : 'Add New Exam'}
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <div className="card mb-6">
          <h4 className="text-md font-medium text-gray-900 mb-4">
            {editingExam ? 'Edit Target Exam' : 'Add New Target Exam'}
          </h4>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                Name *
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                required
                className="input-field"
                placeholder="Enter exam name"
              />
            </div>
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                className="input-field"
                rows={3}
                placeholder="Enter exam description"
              />
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={formLoading}
                className="btn-primary"
              >
                {formLoading ? <Loader size="sm" /> : (editingExam ? 'Update' : 'Create')}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* List */}
      <div className="overflow-x-auto">
        {targetExams.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            No target exams found. Create one to get started.
          </div>
        ) : (
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Description
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {targetExams.map(exam => (
                <tr key={exam._id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{exam.name}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-500">
                      {exam.description || 'No description'}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${exam.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                      {exam.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button
                      onClick={() => handleEdit(exam)}
                      className="text-indigo-600 hover:text-indigo-900 mr-4"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(exam._id)}
                      className="text-red-600 hover:text-red-900"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default TargetExamList;
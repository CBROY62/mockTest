import React from 'react';
import { useAuth } from '../contexts/AuthContext';

const DebugInfo: React.FC = () => {
  const { user } = useAuth();
  const token = localStorage.getItem('token');

  const testAPI = async () => {
    try {
      console.log('Testing API connection...');
      
      // Test 1: Get all tests (public endpoint)
      const response = await fetch('http://localhost:5000/api/tests');
      const data = await response.json();
      console.log('✅ Tests API Response:', data);
      
      // Test 2: Check if user is authenticated
      if (token) {
        const authResponse = await fetch('http://localhost:5000/api/auth/me', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        const authData = await authResponse.json();
        console.log('✅ Auth API Response:', authData);
      } else {
        console.log('❌ No token found');
      }
      
    } catch (error) {
      console.error('❌ API Test Failed:', error);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 bg-white p-4 rounded-lg shadow-lg border max-w-sm z-50">
      <h3 className="font-bold text-sm mb-2">Debug Info</h3>
      <div className="text-xs space-y-1">
        <div><strong>User:</strong> {user ? 'Logged In' : 'Not Logged In'}</div>
        <div><strong>Token:</strong> {token ? 'Present' : 'Missing'}</div>
        <div><strong>User ID:</strong> {user?._id || 'N/A'}</div>
        <div><strong>User Name:</strong> {user?.name || 'N/A'}</div>
      </div>
      <button 
        onClick={testAPI}
        className="mt-2 w-full bg-blue-500 text-white text-xs px-2 py-1 rounded hover:bg-blue-600"
      >
        Test API
      </button>
      <div className="mt-2 text-xs text-gray-500">
        Check browser console for results
      </div>
    </div>
  );
};

export default DebugInfo; 
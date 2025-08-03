import React, { useState } from 'react';
import { authAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-toastify';

const LoginTest: React.FC = () => {
  const [mobile, setMobile] = useState('1234567890');
  const [password, setPassword] = useState('123456');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const handleTestLogin = async () => {
    setLoading(true);
    try {
      console.log('Testing login with:', { mobile, password });
      
      const response = await authAPI.loginWithPassword({ mobile, password });
      console.log('Login response:', response);
      
      if (response.data.success) {
        login(response.data.data);
        toast.success('Login successful!');
        console.log('Login successful, user data:', response.data.data);
      } else {
        toast.error('Login failed');
        console.log('Login failed:', response.data);
      }
    } catch (error: any) {
      console.error('Login error:', error);
      toast.error(error.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-4 left-4 bg-white p-4 rounded-lg shadow-lg border max-w-sm z-50">
      <h3 className="font-bold text-sm mb-2">Login Test</h3>
      <div className="space-y-2 text-xs">
        <input
          type="text"
          placeholder="Mobile"
          value={mobile}
          onChange={(e) => setMobile(e.target.value)}
          className="w-full p-1 border rounded text-xs"
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full p-1 border rounded text-xs"
        />
        <button 
          onClick={handleTestLogin}
          disabled={loading}
          className="w-full bg-green-500 text-white text-xs px-2 py-1 rounded hover:bg-green-600 disabled:opacity-50"
        >
          {loading ? 'Logging in...' : 'Test Login'}
        </button>
      </div>
    </div>
  );
};

export default LoginTest; 
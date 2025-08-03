import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { authAPI, targetExamsAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import Loader from '../components/Loader';
import { TargetExam } from '../types';

type SignupMethod = 'password' | 'otp' | 'google';
type UserRole = 'student' | 'admin';

interface SignupFormData {
  name: string;
  mobile: string;
  email: string;
  password: string;
  targetExam: string;
}

const Signup: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [signupMethod, setSignupMethod] = useState<SignupMethod>('password');
  const [userRole, setUserRole] = useState<UserRole>('student');
  const [step, setStep] = useState<'form' | 'otp'>('form');
  const [loading, setLoading] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);
  const [formData, setFormData] = useState<SignupFormData>({
    name: '',
    mobile: '',
    email: '',
    password: '',
    targetExam: ''
  });
  const [otp, setOtp] = useState('');
  const [countdown, setCountdown] = useState(0);
  const [targetExams, setTargetExams] = useState<TargetExam[]>([]);
  const [loadingExams, setLoadingExams] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const validateForm = () => {
    if (!formData.name.trim()) {
      toast.error('Name is required');
      return false;
    }
    if (!formData.mobile.trim()) {
      toast.error('Mobile number is required');
      return false;
    }
    if (formData.mobile.length !== 10) {
      toast.error('Mobile number must be 10 digits');
      return false;
    }
    if (signupMethod === 'password' && !formData.password.trim()) {
      toast.error('Password is required');
      return false;
    }
    if (signupMethod === 'password' && formData.password.length < 6) {
      toast.error('Password must be at least 6 characters long');
      return false;
    }
    if (userRole === 'admin' && !formData.email.trim()) {
      toast.error('Email is required for admin accounts');
      return false;
    }
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      toast.error('Please enter a valid email address');
      return false;
    }
    return true;
  };

  const handlePasswordSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setLoading(true);
    try {
      let response;
      
      if (userRole === 'student') {
        response = await authAPI.studentSignup({
          name: formData.name,
          mobile: formData.mobile,
          email: formData.email || undefined,
          password: formData.password,
          targetExam: formData.targetExam || undefined
        });
      } else {
        response = await authAPI.adminSignup({
          name: formData.name,
          mobile: formData.mobile,
          email: formData.email,
          password: formData.password
        });
      }

      if (response.data.success) {
        toast.success(response.data.message);
        login(response.data.data);
        navigate('/dashboard');
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to create account');
    } finally {
      setLoading(false);
    }
  };

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setLoading(true);
    try {
      const response = await authAPI.sendSignupOTP({
        mobile: formData.mobile,
        name: formData.name,
        email: formData.email || undefined,
        targetExam: formData.targetExam || undefined
      });

      if (response.data.success) {
        toast.success(response.data.message);
        setStep('otp');
        setCountdown(60);
        const timer = setInterval(() => {
          setCountdown(prev => {
            if (prev <= 1) {
              clearInterval(timer);
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!otp.trim()) {
      toast.error('Please enter OTP');
      return;
    }

    setOtpLoading(true);
    try {
      const response = await authAPI.verifySignupOTP({
        mobile: formData.mobile,
        otp: otp
      });

      if (response.data.success) {
        toast.success('Signup successful!');
        login(response.data.data);
        navigate('/dashboard');
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to verify OTP');
    } finally {
      setOtpLoading(false);
    }
  };

  const handleResendOTP = async () => {
    if (countdown > 0) return;

    setOtpLoading(true);
    try {
      const response = await authAPI.sendSignupOTP({
        mobile: formData.mobile,
        name: formData.name,
        email: formData.email || undefined,
        targetExam: formData.targetExam || undefined
      });

      if (response.data.success) {
        toast.success('OTP resent successfully');
        setCountdown(60);
        const timer = setInterval(() => {
          setCountdown(prev => {
            if (prev <= 1) {
              clearInterval(timer);
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to resend OTP');
    } finally {
      setOtpLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    // Mock Google sign-in
    const mockGoogleData = {
      googleId: `google_${Date.now()}`,
      name: 'Google User',
      email: 'googleuser@example.com',
      photo: ''
    };

    try {
      const response = await authAPI.googleLogin(mockGoogleData);
      if (response.data.success) {
        toast.success('Google sign-in successful!');
        login(response.data.data);
        navigate('/dashboard');
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to sign in with Google');
    }
  };

  // Fetch target exams when component mounts
  useEffect(() => {
    const fetchTargetExams = async () => {
      setLoadingExams(true);
      try {
        const response = await targetExamsAPI.getAll();
        // Handle new API response format: { success: true, data: [...] }
        setTargetExams(response.data?.data || response.data || []);
      } catch (error) {
        console.error('Failed to load target exams:', error);
        // Don't show error toast to avoid disrupting signup flow
      } finally {
        setLoadingExams(false);
      }
    };

    fetchTargetExams();
  }, []);

  // Create exam options from fetched target exams
  const examOptions = [
    { value: '', label: 'Select Target Exam' },
    ...targetExams.map(exam => ({
      value: exam._id,
      label: exam.name
    }))
  ];

  const renderSignupForm = () => {
    if (signupMethod === 'otp' && step === 'otp') {
      return (
        <form onSubmit={handleVerifyOTP} className="space-y-6">
          <div>
            <label htmlFor="otp" className="block text-sm font-medium text-gray-700">
              Enter OTP
            </label>
            <input
              id="otp"
              name="otp"
              type="text"
              required
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              className="input-field text-center text-2xl tracking-widest"
              placeholder="000000"
              maxLength={6}
            />
            <p className="mt-2 text-sm text-gray-500">
              OTP sent to {formData.mobile}
            </p>
          </div>

          <div className="flex space-x-3">
            <button
              type="submit"
              disabled={otpLoading}
              className="flex-1 btn-primary"
            >
              {otpLoading ? <Loader size="sm" /> : 'Verify OTP'}
            </button>
            <button
              type="button"
              onClick={handleResendOTP}
              disabled={countdown > 0 || otpLoading}
              className="flex-1 btn-secondary"
            >
              {countdown > 0 ? `Resend (${countdown}s)` : 'Resend'}
            </button>
          </div>

          <div className="text-center">
            <button
              type="button"
              onClick={() => setStep('form')}
              className="text-sm text-primary-600 hover:text-primary-500"
            >
              ← Back to form
            </button>
          </div>
        </form>
      );
    }

    return (
      <form onSubmit={signupMethod === 'password' ? handlePasswordSignup : handleSendOTP} className="space-y-6">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-700">
            Full Name *
          </label>
          <input
            id="name"
            name="name"
            type="text"
            required
            value={formData.name}
            onChange={handleInputChange}
            className="input-field"
            placeholder="Enter your full name"
          />
        </div>

        <div>
          <label htmlFor="mobile" className="block text-sm font-medium text-gray-700">
            Mobile Number *
          </label>
          <input
            id="mobile"
            name="mobile"
            type="tel"
            required
            value={formData.mobile}
            onChange={handleInputChange}
            className="input-field"
            placeholder="Enter 10-digit mobile number"
            maxLength={10}
          />
        </div>

        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700">
            Email Address {userRole === 'admin' ? '*' : ''}
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required={userRole === 'admin'}
            value={formData.email}
            onChange={handleInputChange}
            className="input-field"
            placeholder="Enter your email"
          />
        </div>

        {signupMethod === 'password' && (
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700">
              Password *
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              value={formData.password}
              onChange={handleInputChange}
              className="input-field"
              placeholder="Enter password (min 6 characters)"
            />
          </div>
        )}

        {userRole === 'student' && (
          <div>
            <label htmlFor="targetExam" className="block text-sm font-medium text-gray-700">
              Target Exam
            </label>
            <select
              id="targetExam"
              name="targetExam"
              value={formData.targetExam}
              onChange={handleInputChange}
              className="input-field"
            >
              {examOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        )}

        <div>
          <button
            type="submit"
            disabled={loading}
            className="w-full btn-primary"
          >
            {loading ? <Loader size="sm" /> : (signupMethod === 'password' ? 'Create Account' : 'Send OTP')}
          </button>
        </div>
      </form>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-gray-900">
            {step === 'form' ? 'Create Account' : 'Verify OTP'}
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            {step === 'form' 
              ? 'Join our mock test platform to improve your skills'
              : `Enter the OTP sent to ${formData.mobile}`
            }
          </p>
        </div>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          {/* Role Selection */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Account Type
            </label>
            <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
              <button
                type="button"
                onClick={() => setUserRole('student')}
                className={`flex-1 py-2 px-4 text-sm font-medium rounded-md transition-colors ${
                  userRole === 'student'
                    ? 'bg-white text-primary-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Student
              </button>
              <button
                type="button"
                onClick={() => setUserRole('admin')}
                className={`flex-1 py-2 px-4 text-sm font-medium rounded-md transition-colors ${
                  userRole === 'admin'
                    ? 'bg-white text-primary-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Admin
              </button>
            </div>
          </div>

          {/* Signup Method Selection */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Signup Method
            </label>
            <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
              <button
                type="button"
                onClick={() => {
                  setSignupMethod('password');
                  setStep('form');
                }}
                className={`flex-1 py-2 px-4 text-sm font-medium rounded-md transition-colors ${
                  signupMethod === 'password'
                    ? 'bg-white text-primary-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Password
              </button>
              <button
                type="button"
                onClick={() => {
                  setSignupMethod('otp');
                  setStep('form');
                }}
                className={`flex-1 py-2 px-4 text-sm font-medium rounded-md transition-colors ${
                  signupMethod === 'otp'
                    ? 'bg-white text-primary-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                OTP
              </button>
            </div>
          </div>

          {renderSignupForm()}

          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">Or continue with</span>
              </div>
            </div>

            <div className="mt-6">
              <button
                onClick={handleGoogleSignIn}
                className="w-full flex justify-center items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm bg-white text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                Sign up with Google
              </button>
            </div>
          </div>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Already have an account?{' '}
              <Link to="/login" className="font-medium text-primary-600 hover:text-primary-500">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;
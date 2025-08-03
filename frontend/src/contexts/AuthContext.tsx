import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, AuthResponse } from '../types';
import { authAPI } from '../services/api';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (userData: AuthResponse) => void;
  logout: () => void;
  verifyOTP: (mobile: string, otp: string) => Promise<void>;
  googleLogin: (googleData: any) => Promise<void>;
  updateUser: (userData: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const token = localStorage.getItem('token');
        const savedUser = localStorage.getItem('user');

        console.log('Initializing auth...', { token: !!token, savedUser: !!savedUser });

        if (token && savedUser) {
          try {
            const parsedUser = JSON.parse(savedUser);
            console.log('Parsed user:', parsedUser);
            setUser(parsedUser);
          } catch (error) {
            console.error('Error parsing saved user:', error);
            localStorage.removeItem('token');
            localStorage.removeItem('user');
          }
        } else {
          console.log('No saved auth data found');
        }
      } catch (error) {
        console.error('Error in initializeAuth:', error);
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const login = (userData: AuthResponse) => {
    try {
      console.log('Login called with:', userData);
      // Check if data is nested or at the top level
      const user = userData.data?.user || userData.user;
      const token = userData.data?.token || userData.token;
      
      if (!user || !token) {
        throw new Error('Invalid authentication response');
      }
      
      setUser(user);
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      console.log('Login successful');
    } catch (error) {
      console.error('Error in login:', error);
    }
  };

  const logout = () => {
    try {
      console.log('Logout called');
      setUser(null);
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      console.log('Logout successful');
    } catch (error) {
      console.error('Error in logout:', error);
    }
  };

  const verifyOTP = async (mobile: string, otp: string) => {
    try {
      const response = await authAPI.verifyOTP(mobile, otp);
      login(response.data.data);
    } catch (error) {
      console.error('Error in verifyOTP:', error);
      throw error;
    }
  };

  const googleLogin = async (googleData: any) => {
    try {
      const response = await authAPI.googleLogin(googleData);
      login(response.data.data);
    } catch (error) {
      console.error('Error in googleLogin:', error);
      throw error;
    }
  };

  const updateUser = (userData: User) => {
    try {
      console.log('Update user called with:', userData);
      setUser(userData);
      localStorage.setItem('user', JSON.stringify(userData));
      console.log('User updated successfully');
    } catch (error) {
      console.error('Error in updateUser:', error);
    }
  };

  const value = {
    user,
    loading,
    login,
    logout,
    verifyOTP,
    googleLogin,
    updateUser
  };

  console.log('AuthContext value:', { user: !!user, loading });

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
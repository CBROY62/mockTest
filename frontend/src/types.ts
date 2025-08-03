// User types
export interface User {
  _id: string;
  name: string;
  mobile: string;
  email?: string;
  targetExam?: string;
  photo?: string;
  role: 'user' | 'admin';
  isBlocked?: boolean;
  isEmailVerified?: boolean;
  isMobileVerified?: boolean;
  notificationSettings?: {
    emailNotifications: boolean;
    smsNotifications: boolean;
    testReminders: boolean;
    resultNotifications: boolean;
    promotionalEmails: boolean;
  };
  createdAt: string;
  updatedAt: string;
}

// Auth types
export interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    user: User;
    token: string;
  };
  user: User;
  token: string;
}

// Test types
export interface Test {
  _id: string;
  title: string;
  subject: string;
  examType: string;
  duration: number;
  type: 'Free' | 'Paid';
  level: 'easy' | 'medium' | 'hard';
  price?: number;
  questions: string[]; // Array of question ObjectIds
  targetExam?: string | TargetExam;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// Question types
export interface Question {
  _id: string;
  test?: string;
  questionText: string;
  options: string[];
  correctOption: number;
  explanation?: string;
  subject: string;
  level: 'easy' | 'medium' | 'hard';
  createdAt?: string;
  updatedAt?: string;
}

// Attempt types
export interface Attempt {
  _id: string;
  user: string | User;
  test: string | Test;
  answers: Array<{
    question: string | Question;
    selectedOption: number | null;
    isCorrect?: boolean;
  }>;
  score: number;
  accuracy: number;
  rank?: number;
  timeTaken?: number;
  createdAt: string;
  updatedAt: string;
}

// Leaderboard types
export interface LeaderboardEntry {
  _id: string;
  user: {
    _id: string;
    name: string;
    photo?: string;
  };
  score: number;
  accuracy: number;
  timeTaken?: number;
  date?: string;
  createdAt: string;
}

// API Response type
export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

// Payment types
export interface Payment {
  _id: string;
  user: string | User;
  test: string | Test;
  amount: number;
  status: 'pending' | 'completed' | 'failed' | 'paid';
  orderId?: string;
  paymentId?: string;
  razorpayOrderId?: string;
  createdAt: string;
  updatedAt: string;
}

// Target Exam types
export interface TargetExam {
  _id: string;
  name: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}
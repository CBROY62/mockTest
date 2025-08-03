export interface User {
  _id: string;
  name: string;
  mobile: string;
  email?: string;
  targetExam?: string;
  photo?: string;
  role: 'user' | 'admin';
  googleId?: string;
  isBlocked?: boolean;
  isEmailVerified?: boolean;
  isMobileVerified?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Test {
  _id: string;
  title: string;
  subject: string;
  examType: string;
  duration: number;
  type: 'Free' | 'Paid';
  level: 'easy' | 'medium' | 'hard';
  price?: number;
  questions: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Question {
  _id: string;
  test: string;
  questionText: string;
  options: string[];
  correctOption: number;
  explanation?: string;
  subject: string;
  level: 'easy' | 'medium' | 'hard';
  createdAt: string;
  updatedAt: string;
}

export interface Answer {
  question: string;
  selectedOption: number | null;
  isCorrect: boolean;
}

export interface Attempt {
  _id: string;
  user: string;
  test: string;
  answers: Answer[];
  score: number;
  accuracy: number;
  rank?: number;
  timeTaken?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Payment {
  _id: string;
  user: User | string;
  test: Test | string;
  amount: number;
  status: 'pending' | 'paid' | 'failed';
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface LeaderboardEntry {
  _id: string;
  test: string;
  user: User;
  score: number;
  timeTaken: number;
  date: string;
  rank?: number;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
} 
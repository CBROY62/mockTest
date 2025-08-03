const express = require('express');
const router = express.Router();
const {
  studentSignup,
  adminSignup,
  loginWithPassword,
  sendSignupOTP,
  verifySignupOTP,
  sendOTP,
  verifyOTP,
  googleLogin,
  getMe,
  updateProfile,
  changePassword,
  deleteAccount,
  updateNotificationSettings,
  adminChangeUserPassword
} = require('../controllers/authController');
const { auth, adminAuth } = require('../middlewares/auth');

// Password-based authentication routes
router.post('/student/signup', studentSignup);
router.post('/admin/signup', adminSignup);
router.post('/login/password', loginWithPassword);

// OTP-based authentication routes
router.post('/signup/send-otp', sendSignupOTP);
router.post('/signup/verify-otp', verifySignupOTP);
router.post('/send-otp', sendOTP);
router.post('/verify-otp', verifyOTP);

// Social login routes
router.post('/google', googleLogin);

// Protected routes
router.get('/me', auth, getMe);
router.put('/profile', auth, updateProfile);
router.put('/change-password', auth, changePassword);
router.put('/notification-settings', auth, updateNotificationSettings);
router.delete('/account', auth, deleteAccount);

// Admin routes
router.put('/users/:id/password', adminAuth, adminChangeUserPassword);

module.exports = router; 
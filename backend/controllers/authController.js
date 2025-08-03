const User = require('../models/User');
const jwt = require('jsonwebtoken');
const generateToken = require('../utils/generateToken');
const generateOTP = require('../utils/generateOTP');

// Student signup with password
const studentSignup = async (req, res) => {
  try {
    const { name, mobile, email, password, targetExam } = req.body;

    if (!name || !mobile || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, mobile number, and password are required'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long'
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ 
      $or: [{ mobile }, { email: email || '' }] 
    });
    
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User with this mobile number or email already exists'
      });
    }

    // Create new student user
    const user = new User({
      name,
      mobile,
      email: email || '',
      password,
      targetExam: targetExam || '',
      role: 'user',
      isBlocked: false,
      isEmailVerified: false,
      isMobileVerified: false
    });

    await user.save();

    // Generate token
    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: 'Student account created successfully',
      data: {
        token,
        user: {
          _id: user._id,
          name: user.name,
          mobile: user.mobile,
          email: user.email,
          targetExam: user.targetExam,
          role: user.role,
          photo: user.photo,
          googleId: user.googleId,
          isBlocked: user.isBlocked,
          isEmailVerified: user.isEmailVerified,
          isMobileVerified: user.isMobileVerified,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt
        }
      }
    });
  } catch (error) {
    console.error('Student signup error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create student account'
    });
  }
};

// Admin signup with password
const adminSignup = async (req, res) => {
  try {
    const { name, mobile, email, password } = req.body;

    if (!name || !mobile || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, mobile number, email, and password are required for admin'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long'
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ 
      $or: [{ mobile }, { email }] 
    });
    
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User with this mobile number or email already exists'
      });
    }

    // Create new admin user
    const user = new User({
      name,
      mobile,
      email,
      password,
      role: 'admin',
      isBlocked: false,
      isEmailVerified: true,
      isMobileVerified: true
    });

    await user.save();

    // Generate token
    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: 'Admin account created successfully',
      data: {
        token,
        user: {
          _id: user._id,
          name: user.name,
          mobile: user.mobile,
          email: user.email,
          targetExam: user.targetExam,
          role: user.role,
          photo: user.photo,
          googleId: user.googleId,
          isBlocked: user.isBlocked,
          isEmailVerified: user.isEmailVerified,
          isMobileVerified: user.isMobileVerified,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt
        }
      }
    });
  } catch (error) {
    console.error('Admin signup error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create admin account'
    });
  }
};

// Login with password
const loginWithPassword = async (req, res) => {
  try {
    const { mobile, password } = req.body;

    if (!mobile || !password) {
      return res.status(400).json({
        success: false,
        message: 'Mobile number and password are required'
      });
    }

    // Find user by mobile number
    const user = await User.findOne({ mobile });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid mobile number or password'
      });
    }

    if (user.isBlocked) {
      return res.status(403).json({
        success: false,
        message: 'Account is blocked. Contact support.'
      });
    }

    // Check if user has password (for password-based login)
    if (!user.password) {
      return res.status(401).json({
        success: false,
        message: 'This account uses OTP login. Please use OTP verification.'
      });
    }

    // Compare password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid mobile number or password'
      });
    }

    // Generate token
    const token = generateToken(user._id);

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        user: {
          _id: user._id,
          name: user.name,
          mobile: user.mobile,
          email: user.email,
          targetExam: user.targetExam,
          role: user.role,
          photo: user.photo,
          googleId: user.googleId,
          isBlocked: user.isBlocked,
          isEmailVerified: user.isEmailVerified,
          isMobileVerified: user.isMobileVerified,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt
        }
      }
    });
  } catch (error) {
    console.error('Password login error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to login'
    });
  }
};

// Send OTP for signup
const sendSignupOTP = async (req, res) => {
  try {
    const { mobile, name, email, targetExam } = req.body;

    if (!mobile || !name) {
      return res.status(400).json({
        success: false,
        message: 'Mobile number and name are required'
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ mobile });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User with this mobile number already exists'
      });
    }

    // Generate OTP
    const otp = generateOTP();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Create temporary user or update existing temporary user
    await User.findOneAndUpdate(
      { mobile, role: { $exists: false } }, // Temporary user
      {
        mobile,
        name,
        email: email || '',
        targetExam: targetExam || '',
        otp,
        otpExpires,
        role: 'user',
        isBlocked: false
      },
      { upsert: true, new: true }
    );

    res.json({
      success: true,
      message: `OTP sent to ${mobile}`,
      data: { mobile, otp } // In production, remove otp from response
    });
  } catch (error) {
    console.error('Send signup OTP error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send OTP'
    });
  }
};

// Verify OTP and complete signup
const verifySignupOTP = async (req, res) => {
  try {
    const { mobile, otp } = req.body;

    if (!mobile || !otp) {
      return res.status(400).json({
        success: false,
        message: 'Mobile number and OTP are required'
      });
    }

    // Find user with this mobile and OTP
    const user = await User.findOne({
      mobile,
      otp,
      otpExpires: { $gt: new Date() }
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid OTP or OTP expired'
      });
    }

    // Clear OTP and activate user
    user.otp = undefined;
    user.otpExpires = undefined;
    user.isMobileVerified = true;
    await user.save();

    // Generate token
    const token = generateToken(user._id);

    res.json({
      success: true,
      message: 'Signup successful',
      data: {
        token,
        user: {
          _id: user._id,
          name: user.name,
          mobile: user.mobile,
          email: user.email,
          targetExam: user.targetExam,
          role: user.role,
          photo: user.photo,
          googleId: user.googleId,
          isBlocked: user.isBlocked,
          isEmailVerified: user.isEmailVerified,
          isMobileVerified: user.isMobileVerified,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt
        }
      }
    });
  } catch (error) {
    console.error('Verify signup OTP error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to verify OTP'
    });
  }
};

// Send OTP for login
const sendOTP = async (req, res) => {
  try {
    const { mobile } = req.body;

    if (!mobile) {
      return res.status(400).json({
        success: false,
        message: 'Mobile number is required'
      });
    }

    // Find existing user
    const user = await User.findOne({ mobile });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found. Please sign up first.'
      });
    }

    if (user.isBlocked) {
      return res.status(403).json({
        success: false,
        message: 'Account is blocked. Contact support.'
      });
    }

    // Generate OTP
    const otp = generateOTP();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Update user with OTP
    user.otp = otp;
    user.otpExpires = otpExpires;
    await user.save();

    res.json({
      success: true,
      message: `OTP sent to ${mobile}`,
      data: { mobile, otp } // In production, remove otp from response
    });
  } catch (error) {
    console.error('Send OTP error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send OTP'
    });
  }
};

// Verify OTP for login
const verifyOTP = async (req, res) => {
  try {
    const { mobile, otp } = req.body;

    if (!mobile || !otp) {
      return res.status(400).json({
        success: false,
        message: 'Mobile number and OTP are required'
      });
    }

    // Find user with this mobile and OTP
    const user = await User.findOne({
      mobile,
      otp,
      otpExpires: { $gt: new Date() }
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid OTP or OTP expired'
      });
    }

    if (user.isBlocked) {
      return res.status(403).json({
        success: false,
        message: 'Account is blocked. Contact support.'
      });
    }

    // Clear OTP
    user.otp = undefined;
    user.otpExpires = undefined;
    user.isMobileVerified = true;
    await user.save();

    // Generate token
    const token = generateToken(user._id);

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        user: {
          _id: user._id,
          name: user.name,
          mobile: user.mobile,
          email: user.email,
          targetExam: user.targetExam,
          role: user.role,
          photo: user.photo,
          googleId: user.googleId,
          isBlocked: user.isBlocked,
          isEmailVerified: user.isEmailVerified,
          isMobileVerified: user.isMobileVerified,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt
        }
      }
    });
  } catch (error) {
    console.error('Verify OTP error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to verify OTP'
    });
  }
};

// Google login (mock)
const googleLogin = async (req, res) => {
  try {
    const { googleId, name, email, photo } = req.body;

    if (!googleId || !name) {
      return res.status(400).json({
        success: false,
        message: 'Google ID and name are required'
      });
    }

    // Find or create user
    let user = await User.findOne({ googleId });

    if (!user) {
      // Create new user
      user = new User({
        googleId,
        name,
        email: email || '',
        photo: photo || '',
        role: 'user',
        isBlocked: false,
        isEmailVerified: true,
        isMobileVerified: false
      });
      await user.save();
    }

    if (user.isBlocked) {
      return res.status(403).json({
        success: false,
        message: 'Account is blocked. Contact support.'
      });
    }

    // Generate token
    const token = generateToken(user._id);

    res.json({
      success: true,
      message: 'Google login successful',
      data: {
        token,
        user: {
          _id: user._id,
          name: user.name,
          mobile: user.mobile,
          email: user.email,
          targetExam: user.targetExam,
          role: user.role,
          photo: user.photo,
          googleId: user.googleId,
          isBlocked: user.isBlocked,
          isEmailVerified: user.isEmailVerified,
          isMobileVerified: user.isMobileVerified,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt
        }
      }
    });
  } catch (error) {
    console.error('Google login error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to login with Google'
    });
  }
};

// Get current user
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-otp -otpExpires -password');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      data: {
        _id: user._id,
        name: user.name,
        mobile: user.mobile,
        email: user.email,
        targetExam: user.targetExam,
        role: user.role,
        photo: user.photo,
        googleId: user.googleId,
        isBlocked: user.isBlocked,
        isEmailVerified: user.isEmailVerified,
        isMobileVerified: user.isMobileVerified,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      }
    });
  } catch (error) {
    console.error('Get me error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get user data'
    });
  }
};

// Update user profile
const updateProfile = async (req, res) => {
  try {
    const { name, email, targetExam } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { name, email, targetExam },
      { new: true }
    ).select('-otp -otpExpires -password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: user
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update profile'
    });
  }
};

// Change password
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Current password and new password are required'
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters long'
      });
    }

    const user = await User.findById(req.user.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if user has a password (for OTP-only users)
    if (!user.password) {
      return res.status(400).json({
        success: false,
        message: 'Password change not available for OTP-only accounts'
      });
    }

    // Verify current password
    const isPasswordValid = await user.comparePassword(currentPassword);
    if (!isPasswordValid) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    // Update password
    user.password = newPassword;
    await user.save();

    res.json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to change password'
    });
  }
};

// Delete account
const deleteAccount = async (req, res) => {
  try {
    const { password } = req.body;

    const user = await User.findById(req.user.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // If user has a password, verify it
    if (user.password) {
      if (!password) {
        return res.status(400).json({
          success: false,
          message: 'Password is required to delete account'
        });
      }

      const isPasswordValid = await user.comparePassword(password);
      if (!isPasswordValid) {
        return res.status(400).json({
          success: false,
          message: 'Password is incorrect'
        });
      }
    }

    // Delete user's attempts and payments
    const Attempt = require('../models/Attempt');
    const Payment = require('../models/Payment');
    
    await Attempt.deleteMany({ user: req.user.id });
    await Payment.deleteMany({ user: req.user.id });
    
    // Delete the user
    await User.findByIdAndDelete(req.user.id);

    res.json({
      success: true,
      message: 'Account deleted successfully'
    });
  } catch (error) {
    console.error('Delete account error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete account'
    });
  }
};

// Update notification settings
const updateNotificationSettings = async (req, res) => {
  try {
    const { notificationSettings } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { notificationSettings },
      { new: true }
    ).select('-otp -otpExpires -password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'Notification settings updated successfully',
      data: user
    });
  } catch (error) {
    console.error('Update notification settings error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update notification settings'
    });
  }
};

// Admin: Change user password
const adminChangeUserPassword = async (req, res) => {
  try {
    const { newPassword } = req.body;
    const userId = req.params.id;

    if (!newPassword) {
      return res.status(400).json({
        success: false,
        message: 'New password is required'
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long'
      });
    }

    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Update password
    user.password = newPassword;
    await user.save();

    res.json({
      success: true,
      message: 'User password changed successfully'
    });
  } catch (error) {
    console.error('Admin change user password error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to change user password'
    });
  }
};

module.exports = {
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
}; 
const jwt = require('jsonwebtoken');
const Student = require('../models/Student');
const Warden = require('../models/Warden');
const Admin = require('../models/Admin');

// Helper to generate JWT
const generateToken = (id, role) => {
  return jwt.sign(
    { id, role },
    process.env.JWT_SECRET || 'aura_super_secure_space_grade_jwt_secret_token_2026',
    { expiresIn: '30d' }
  );
};

// @desc    Register a new Student
// @route   POST /api/auth/register
// @access  Public
const registerStudent = async (req, res, next) => {
  try {
    const { name, email, password, rollNo, preferences } = req.body;

    // Check if student already exists
    const emailExists = await Student.findOne({ email });
    const rollNoExists = await Student.findOne({ rollNo });

    if (emailExists || rollNoExists) {
      res.status(400);
      throw new Error('Email or Roll Number already registered');
    }

    // Generate quick mockup QR code mock string
    const qrCodeMock = `AURA_STU_${rollNo}_${Date.now()}`;

    const student = await Student.create({
      name,
      email,
      password,
      rollNo,
      preferences: preferences || {
        sleepSchedule: 'Flexible',
        studyHabits: 'Flexible',
        foodPreference: 'No Preference',
        interests: []
      },
      qrCode: qrCodeMock
    });

    if (student) {
      res.status(201).json({
        success: true,
        token: generateToken(student._id, 'student'),
        user: {
          id: student._id,
          name: student.name,
          email: student.email,
          role: student.role,
          rollNo: student.rollNo,
          feeStatus: student.feeStatus,
          isApproved: student.isApproved
        }
      });
    } else {
      res.status(400);
      throw new Error('Invalid student data submitted');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Login User (Student, Warden, Admin)
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res, next) => {
  try {
    const { email, password, role } = req.body;

    if (!email || !password || !role) {
      res.status(400);
      throw new Error('Please provide email, password, and role');
    }

    let user;
    if (role === 'student') {
      user = await Student.findOne({ email }).populate('room');
    } else if (role === 'warden') {
      user = await Warden.findOne({ email });
    } else if (role === 'admin') {
      user = await Admin.findOne({ email });
    } else {
      res.status(400);
      throw new Error('Invalid role specified');
    }

    if (user && (await user.comparePassword(password))) {
      res.json({
        success: true,
        token: generateToken(user._id, role),
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          rollNo: user.rollNo || null,
          hostelWing: user.hostelWing || null,
          feeStatus: user.feeStatus || null,
          isApproved: user.isApproved !== undefined ? user.isApproved : true,
          room: user.room || null
        }
      });
    } else {
      res.status(401);
      throw new Error('Invalid credentials or password matching failed');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Forgot Password (Mock)
// @route   POST /api/auth/forgot-password
// @access  Public
const forgotPassword = async (req, res, next) => {
  try {
    const { email, role } = req.body;

    if (!email || !role) {
      res.status(400);
      throw new Error('Please provide email and role');
    }

    let user;
    if (role === 'student') {
      user = await Student.findOne({ email });
    } else if (role === 'warden') {
      user = await Warden.findOne({ email });
    } else if (role === 'admin') {
      user = await Admin.findOne({ email });
    }

    if (!user) {
      res.status(404);
      throw new Error('User not found in system records');
    }

    // Return a mock success response detailing password override
    // In a real SMTP app, we'd email a token. We'll simulate this beautifully.
    res.json({
      success: true,
      message: `Password recovery instructions simulated! For demonstration purposes, we have reset your password to 'aura123'. Please log in using this password and update it.`
    });

    // Override password
    user.password = 'aura123';
    await user.save();
  } catch (error) {
    next(error);
  }
};

// @desc    Get Current Logged in User Profile
// @route   GET /api/auth/profile
// @access  Private
const getProfile = async (req, res, next) => {
  try {
    if (!req.user) {
      res.status(404);
      throw new Error('Profile record not resolved');
    }

    res.json({
      success: true,
      user: req.user
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerStudent,
  loginUser,
  forgotPassword,
  getProfile
};

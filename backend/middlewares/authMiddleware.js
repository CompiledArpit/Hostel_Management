const jwt = require('jsonwebtoken');
const Student = require('../models/Student');
const Warden = require('../models/Warden');
const Admin = require('../models/Admin');

// Verify JWT and authenticate user
const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // Get token from header
      token = req.headers.authorization.split(' ')[1];

      // Decode token
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'aura_super_secure_space_grade_jwt_secret_token_2026');

      // Fetch user based on role in token
      if (decoded.role === 'student') {
        req.user = await Student.findById(decoded.id).select('-password');
      } else if (decoded.role === 'warden') {
        req.user = await Warden.findById(decoded.id).select('-password');
      } else if (decoded.role === 'admin') {
        req.user = await Admin.findById(decoded.id).select('-password');
      }

      if (!req.user) {
        return res.status(401).json({ success: false, message: 'User not found in role records' });
      }

      // Append role for down-stream access
      req.userRole = decoded.role;
      next();
    } catch (error) {
      console.error(error);
      return res.status(401).json({ success: false, message: 'Not authorized, token validation failed' });
    }
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized, no session token provided' });
  }
};

// Enforce role permission guards
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.userRole)) {
      return res.status(403).json({
        success: false,
        message: `Role (${req.userRole || 'Guest'}) is not permitted to access this resource`
      });
    }
    next();
  };
};

module.exports = { protect, authorize };

const express = require('express');
const router = express.Router();
const {
  registerStudent,
  loginUser,
  forgotPassword,
  getProfile
} = require('../controllers/authController');
const { protect } = require('../middlewares/authMiddleware');

router.post('/register', registerStudent);
router.post('/login', loginUser);
router.post('/forgot-password', forgotPassword);
router.get('/profile', protect, getProfile);

module.exports = router;

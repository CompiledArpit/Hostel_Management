const express = require('express');
const router = express.Router();
const {
  chatbotResponse,
  analyzeComplaint,
  calculateCompatibility,
  predictAttendance
} = require('../controllers/aiController');
const { protect, authorize } = require('../middlewares/authMiddleware');

// All AI routes require basic JWT token validation
router.use(protect);

router.post('/chatbot', chatbotResponse);
router.post('/analyze-complaint', analyzeComplaint);

// Room allocation and attendance predictions are restricted to administrative dashboards
router.post('/smart-allocation', authorize('admin'), calculateCompatibility);
router.get('/attendance-prediction', authorize('warden', 'admin'), predictAttendance);

module.exports = router;

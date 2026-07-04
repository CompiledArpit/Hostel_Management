const express = require('express');
const router = express.Router();
const {
  getAvailableRooms,
  applyForRoom,
  getPayments,
  makeMockPayment,
  submitComplaint,
  getComplaints,
  submitLeave,
  getLeaves,
  getMessMenu,
  getNotifications,
  updatePreferences
} = require('../controllers/studentController');
const { protect, authorize } = require('../middlewares/authMiddleware');

// All student routes are protected and gated for Student role
router.use(protect);
router.use(authorize('student'));

router.get('/available-rooms', getAvailableRooms);
router.post('/apply-room', applyForRoom);
router.get('/payments', getPayments);
router.post('/pay-fee', makeMockPayment);
router.post('/complaints', submitComplaint);
router.get('/complaints', getComplaints);
router.post('/leaves', submitLeave);
router.get('/leaves', getLeaves);
router.get('/mess-menu', getMessMenu);
router.get('/notifications', getNotifications);
router.put('/profile-preferences', updatePreferences);

module.exports = router;

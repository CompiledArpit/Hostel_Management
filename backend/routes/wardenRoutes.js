const express = require('express');
const router = express.Router();
const {
  getStudentsByWing,
  markAttendance,
  getAttendanceHistory,
  getLeaves,
  updateLeaveStatus,
  getComplaints,
  updateComplaintStatus,
  triggerEmergencyAlert
} = require('../controllers/wardenController');
const { protect, authorize } = require('../middlewares/authMiddleware');

// Gated for Warden role
router.use(protect);
router.use(authorize('warden'));

router.get('/students', getStudentsByWing);
router.route('/attendance')
  .post(markAttendance)
  .get(getAttendanceHistory);
router.route('/leaves')
  .get(getLeaves);
router.put('/leaves/:id', updateLeaveStatus);
router.get('/complaints', getComplaints);
router.put('/complaints/:id', updateComplaintStatus);
router.post('/emergency-alert', triggerEmergencyAlert);

module.exports = router;

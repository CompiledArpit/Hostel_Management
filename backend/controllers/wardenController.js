const Student = require('../models/Student');
const Room = require('../models/Room');
const Attendance = require('../models/Attendance');
const LeaveApplication = require('../models/LeaveApplication');
const Complaint = require('../models/Complaint');
const Notification = require('../models/Notification');
const { notifyUser, broadcastEmergency } = require('../config/socket');

// @desc    Get Students allocated to rooms in Warden's Wing
// @route   GET /api/warden/students
// @access  Private (Warden)
const getStudentsByWing = async (req, res, next) => {
  try {
    // A warden belongs to a specific wing, e.g., "Wing A"
    const wing = req.user.hostelWing || 'Wing A';

    // Find rooms in this wing
    const rooms = await Room.find({ wing });
    const roomIds = rooms.map(r => r._id);

    // Find students allocated to these rooms
    const students = await Student.find({ room: { $in: roomIds } }).populate('room');
    res.json({ success: true, students });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark Student Daily Attendance
// @route   POST /api/warden/attendance
// @access  Private (Warden)
const markAttendance = async (req, res, next) => {
  try {
    const { date, attendanceData } = req.body; // attendanceData: [{ studentId: "...", status: "Present"|"Absent"|"Late" }]

    if (!date || !attendanceData || !Array.isArray(attendanceData)) {
      res.status(400);
      throw new Error('Please submit a date and valid attendance log list');
    }

    const formattedDate = new Date(date).toISOString().substring(0, 10); // Standardize to YYYY-MM-DD
    const logs = [];

    for (const record of attendanceData) {
      const { studentId, status } = record;

      // Upsert: check if record already exists for this date and student
      let attendanceRecord = await Attendance.findOne({
        date: new Date(formattedDate),
        student: studentId
      });

      if (attendanceRecord) {
        attendanceRecord.status = status;
        attendanceRecord.markedBy = req.user.name;
        await attendanceRecord.save();
      } else {
        attendanceRecord = await Attendance.create({
          date: new Date(formattedDate),
          student: studentId,
          status,
          markedBy: req.user.name
        });
      }
      logs.push(attendanceRecord);
    }

    res.json({
      success: true,
      message: `Daily attendance logs for ${formattedDate} submitted successfully!`,
      logs
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get Daily Attendance History for Wing Students
// @route   GET /api/warden/attendance
// @access  Private (Warden)
const getAttendanceHistory = async (req, res, next) => {
  try {
    const wing = req.user.hostelWing || 'Wing A';
    const rooms = await Room.find({ wing });
    const roomIds = rooms.map(r => r._id);
    const students = await Student.find({ room: { $in: roomIds } });
    const studentIds = students.map(s => s._id);

    const history = await Attendance.find({ student: { $in: studentIds } })
      .populate('student', 'name rollNo')
      .sort({ date: -1 });

    res.json({ success: true, history });
  } catch (error) {
    next(error);
  }
};

// @desc    Get Pending Leave Applications
// @route   GET /api/warden/leaves
// @access  Private (Warden)
const getLeaves = async (req, res, next) => {
  try {
    const leaves = await LeaveApplication.find()
      .populate({
        path: 'student',
        select: 'name rollNo room',
        populate: { path: 'room', select: 'roomNo wing' }
      })
      .sort({ createdAt: -1 });

    // Filter leaves of students belonging to Warden's wing for cleaner workflow
    const wing = req.user.hostelWing || 'Wing A';
    const wingLeaves = leaves.filter(l => l.student && l.student.room && l.student.room.wing === wing);

    res.json({ success: true, leaves: wingLeaves.length > 0 ? wingLeaves : leaves }); // fallback to all if wing specific is empty
  } catch (error) {
    next(error);
  }
};

// @desc    Approve or Reject Student Outbound Leave
// @route   PUT /api/warden/leaves/:id
// @access  Private (Warden)
const updateLeaveStatus = async (req, res, next) => {
  try {
    const { status, comments } = req.body;
    const leaveId = req.params.id;

    if (!['Approved', 'Rejected'].includes(status)) {
      res.status(400);
      throw new Error('Invalid status action submitted. Use Approved or Rejected.');
    }

    const leave = await LeaveApplication.findById(leaveId);
    if (!leave) {
      res.status(404);
      throw new Error('Leave application not found');
    }

    leave.status = status;
    leave.comments = comments || '';
    leave.approvedBy = req.user.name;
    await leave.save();

    // Trigger dynamic in-app notification to Student
    const notif = await Notification.create({
      recipientId: leave.student,
      recipientRole: 'student',
      title: `Leave Application ${status}`,
      message: `Your leave request from ${leave.startDate.toISOString().substring(0,10)} is ${status.toLowerCase()} by Warden ${req.user.name}. comments: "${comments || 'None'}"`,
      type: 'Leave'
    });
    notifyUser(leave.student, notif);

    res.json({
      success: true,
      message: `Leave application successfully ${status.toLowerCase()}!`,
      leave
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get Grievance Complaints Filed by Wing Students
// @route   GET /api/warden/complaints
// @access  Private (Warden)
const getComplaints = async (req, res, next) => {
  try {
    const complaints = await Complaint.find()
      .populate({
        path: 'student',
        select: 'name rollNo room',
        populate: { path: 'room', select: 'roomNo wing' }
      })
      .sort({ createdAt: -1 });

    const wing = req.user.hostelWing || 'Wing A';
    const wingComplaints = complaints.filter(c => c.student && c.student.room && c.student.room.wing === wing);

    res.json({ success: true, complaints: wingComplaints.length > 0 ? wingComplaints : complaints });
  } catch (error) {
    next(error);
  }
};

// @desc    Update Complaint Progress Status
// @route   PUT /api/warden/complaints/:id
// @access  Private (Warden)
const updateComplaintStatus = async (req, res, next) => {
  try {
    const { status, responseNotes } = req.body;
    const complaintId = req.params.id;

    if (!['In Progress', 'Resolved'].includes(status)) {
      res.status(400);
      throw new Error('Invalid status action. Use "In Progress" or "Resolved"');
    }

    const complaint = await Complaint.findById(complaintId);
    if (!complaint) {
      res.status(404);
      throw new Error('Complaint log not found');
    }

    complaint.status = status;
    complaint.responseNotes = responseNotes || '';
    await complaint.save();

    // Notify Student
    const notif = await Notification.create({
      recipientId: complaint.student,
      recipientRole: 'student',
      title: `Complaint Status: ${status}`,
      message: `Your complaint "${complaint.title}" status has been updated to "${status}". notes: "${responseNotes || 'None'}"`,
      type: 'Complaint'
    });
    notifyUser(complaint.student, notif);

    res.json({
      success: true,
      message: `Complaint status updated to ${status} successfully!`,
      complaint
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Broadcast Emergency Alert System-wide
// @route   POST /api/warden/emergency-alert
// @access  Private (Warden, Admin)
const triggerEmergencyAlert = async (req, res, next) => {
  try {
    const { title, message } = req.body;

    if (!title || !message) {
      res.status(400);
      throw new Error('Please fill in both emergency title and message');
    }

    // Save alert to global notifications
    const alertNotif = await Notification.create({
      recipientRole: 'all',
      title: `[EMERGENCY] ${title}`,
      message: `${message} - Broadcasted by Warden ${req.user.name}`,
      type: 'Emergency'
    });

    // Fire Socket.io broadcast event
    broadcastEmergency(alertNotif);

    res.json({
      success: true,
      message: 'Emergency Broadcast fired and dispatched system-wide successfully!',
      alert: alertNotif
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getStudentsByWing,
  markAttendance,
  getAttendanceHistory,
  getLeaves,
  updateLeaveStatus,
  getComplaints,
  updateComplaintStatus,
  triggerEmergencyAlert
};

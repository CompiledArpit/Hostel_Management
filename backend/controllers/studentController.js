const Student = require('../models/Student');
const Room = require('../models/Room');
const Payment = require('../models/Payment');
const Complaint = require('../models/Complaint');
const LeaveApplication = require('../models/LeaveApplication');
const Notification = require('../models/Notification');
const { notifyRole } = require('../config/socket');

// @desc    Get Available Rooms for application
// @route   GET /api/student/available-rooms
// @access  Private (Student)
const getAvailableRooms = async (req, res, next) => {
  try {
    const rooms = await Room.find({ occupied: { $lt: 4 } }); // Quad maximum
    res.json({ success: true, rooms });
  } catch (error) {
    next(error);
  }
};

// @desc    Apply for Hostel Room Allocation
// @route   POST /api/student/apply-room
// @access  Private (Student)
const applyForRoom = async (req, res, next) => {
  try {
    const { roomNo } = req.body;
    const studentId = req.user._id;

    const student = await Student.findById(studentId);
    if (student.room) {
      res.status(400);
      throw new Error('You already have a room allocated or are pending allocation');
    }

    const room = await Room.findOne({ roomNo });
    if (!room) {
      res.status(404);
      throw new Error('Selected room not found');
    }

    if (room.occupied >= room.capacity) {
      res.status(400);
      throw new Error('Selected room is fully occupied');
    }

    // In the AURA smart hostel, the student submits a request.
    // The Admin approves room allocation or smart allocates it.
    // Let's create a pending request log by setting isApproved to false, 
    // or let's create a direct room application.
    // We will save room request indicator or directly assign it (pending approval).
    // Let's attach room to student (but unapproved room status, or simple admin-approval flow).
    // For seamless UX, let's pre-assign room and wait for Admin to approve.
    student.room = room._id;
    await student.save();

    // Trigger Real-time socket event for Admins and Wardens
    const newNotif = await Notification.create({
      recipientRole: 'admin',
      title: 'New Room Application',
      message: `Student ${student.name} (${student.rollNo}) applied for Room ${room.roomNo}`,
      type: 'Alert'
    });
    notifyRole('admin', newNotif);

    res.json({
      success: true,
      message: `Room application for ${room.roomNo} successfully submitted and awaiting admin approval!`,
      student
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get Student Payment Details
// @route   GET /api/student/payments
// @access  Private (Student)
const getPayments = async (req, res, next) => {
  try {
    const payments = await Payment.find({ student: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, payments });
  } catch (error) {
    next(error);
  }
};

// @desc    Make Mock Rent Payment
// @route   POST /api/student/pay-fee
// @access  Private (Student)
const makeMockPayment = async (req, res, next) => {
  try {
    const { paymentId, paymentMethod } = req.body;

    const payment = await Payment.findById(paymentId);
    if (!payment) {
      res.status(404);
      throw new Error('Payment invoice not found');
    }

    if (payment.status === 'Paid') {
      res.status(400);
      throw new Error('Invoice is already paid');
    }

    // Process mock gateway verification
    const mockTxId = `TXN_AURA_${Math.floor(100000 + Math.random() * 900000)}`;

    payment.status = 'Paid';
    payment.paymentMethod = paymentMethod || 'UPI';
    payment.transactionId = mockTxId;
    payment.paidAt = Date.now();
    await payment.save();

    // Update Student fee status
    const student = await Student.findById(req.user._id);
    student.feeStatus = 'Paid';
    await student.save();

    // Generate real-time confirmation notification
    await Notification.create({
      recipientId: req.user._id,
      recipientRole: 'student',
      title: 'Fee Payment Confirmed',
      message: `Rent invoice of INR ${payment.amount} for ${payment.billingPeriod} paid successfully. Tx ID: ${mockTxId}`,
      type: 'Fee'
    });

    res.json({
      success: true,
      message: 'Fee payment processed and verified successfully!',
      payment
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Submit a Complaint (Integrates with AI analyzer dynamically)
// @route   POST /api/student/complaints
// @access  Private (Student)
const submitComplaint = async (req, res, next) => {
  try {
    const { title, description, category, priority } = req.body;

    if (!title || !description) {
      res.status(400);
      throw new Error('Please fill in both title and description');
    }

    // Default parameters (overwritten if client supplies AI analyzer results directly)
    const finalCategory = category || 'Others';
    const finalPriority = priority || 'Medium';

    const complaint = await Complaint.create({
      student: req.user._id,
      title,
      description,
      category: finalCategory,
      priority: finalPriority,
      status: 'Submitted'
    });

    // Alert wardens
    const newNotif = await Notification.create({
      recipientRole: 'warden',
      title: 'New Complaint Filed',
      message: `Student from Room has filed a complaint: "${title}". AI Priority assigned: ${finalPriority}`,
      type: 'Complaint'
    });
    notifyRole('warden', newNotif);

    res.status(201).json({
      success: true,
      message: 'Complaint filed successfully! AI analyzer has cataloged the priority.',
      complaint
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get Student Complaints
// @route   GET /api/student/complaints
// @access  Private (Student)
const getComplaints = async (req, res, next) => {
  try {
    const complaints = await Complaint.find({ student: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, complaints });
  } catch (error) {
    next(error);
  }
};

// @desc    Submit Outbound Leave Application
// @route   POST /api/student/leaves
// @access  Private (Student)
const submitLeave = async (req, res, next) => {
  try {
    const { startDate, endDate, reason } = req.body;

    if (!startDate || !endDate || !reason) {
      res.status(400);
      throw new Error('All fields (start, end, reason) are required');
    }

    const leave = await LeaveApplication.create({
      student: req.user._id,
      startDate,
      endDate,
      reason,
      status: 'Pending'
    });

    // Alert wardens
    const newNotif = await Notification.create({
      recipientRole: 'warden',
      title: 'Leave Request Pending',
      message: `Student ${req.user.name} requested leave from ${startDate.substring(0,10)} to ${endDate.substring(0,10)}`,
      type: 'Leave'
    });
    notifyRole('warden', newNotif);

    res.status(201).json({
      success: true,
      message: 'Leave application submitted successfully. Warden notified.',
      leave
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get Student Leave Applications
// @route   GET /api/student/leaves
// @access  Private (Student)
const getLeaves = async (req, res, next) => {
  try {
    const leaves = await LeaveApplication.find({ student: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, leaves });
  } catch (error) {
    next(error);
  }
};

// @desc    Get Weekly Mess Menu
// @route   GET /api/student/mess-menu
// @access  Private (Student, Warden, Admin)
const getMessMenu = (req, res) => {
  // A futuristic multi-cuisine, high-nutrition mess menu
  const menu = {
    weeklyMenu: [
      { day: 'Monday', breakfast: 'Steamed Idli & Sambhar, Juice', lunch: 'Paneer Makhani, Dal Tadka, Jeera Rice, Roti', snack: 'Vegetable Cutlet, Tea/Coffee', dinner: 'Veg Manchurian, Hakka Noodles, Soup' },
      { day: 'Tuesday', breakfast: 'Aloo Paratha, Butter, Curd', lunch: 'Aloo Gobi, Rajma Chawal, Roti, Salad', snack: 'Samosa, Tea/Coffee', dinner: 'Kadhai Paneer, Laccha Paratha, Halwa' },
      { day: 'Wednesday', breakfast: 'Oats Porridge, Fresh Cut Fruits, Milk', lunch: 'Bhindi Masala, Chana Masala, Steamed Rice, Roti', snack: 'Poha, Tea/Coffee', dinner: 'Chicken Biryani / Veg Pulao, Raita, Gulab Jamun' },
      { day: 'Thursday', breakfast: 'Puri Aloo Sabzi, Halwa, Butter Milk', lunch: 'Mix Veg, Moong Dal, Roti, Rice, Papad', snack: 'Dhokla, Green Chutney, Tea', dinner: 'Mushroom Masala, Butter Roti, Ice Cream' },
      { day: 'Friday', breakfast: 'Bread Butter Toast, Scrambled Eggs, Juice', lunch: 'Shahi Paneer, Dal Makhani, Pulao, Butter Naan', snack: 'Kachori, Tea/Coffee', dinner: 'Schezwan Fried Rice, Chilli Paneer, Spring Roll' },
      { day: 'Saturday', breakfast: 'Poha, Sprouts Salad, Tea/Coffee', lunch: 'Kadi Chawal, Aloo Jeera, Roti, Papad', snack: 'Sandwich, Juice', dinner: 'Butter Paneer Masala, Rumali Roti, Custard' },
      { day: 'Sunday', breakfast: 'Chole Bhature, Lassi', lunch: 'Special Shahi Dum Biryani (Veg/Chicken), Salad', snack: 'Assorted Pakoras, Tea/Coffee', dinner: 'Pav Bhaji, Pulao, Kheer' }
    ],
    messTimings: {
      breakfast: '07:30 AM - 09:30 AM',
      lunch: '12:30 PM - 02:30 PM',
      snack: '05:00 PM - 06:30 PM',
      dinner: '07:30 PM - 09:30 PM'
    }
  };

  res.json({ success: true, menu });
};

// @desc    Get Student Notifications
// @route   GET /api/student/notifications
// @access  Private (Student)
const getNotifications = async (req, res, next) => {
  try {
    const notifications = await Notification.find({
      $or: [
        { recipientId: req.user._id },
        { recipientRole: 'student' },
        { recipientRole: 'all' }
      ]
    }).sort({ createdAt: -1 }).limit(20);

    res.json({ success: true, notifications });
  } catch (error) {
    next(error);
  }
};

// @desc    Update Student Roommate Preference Profile
// @route   PUT /api/student/profile-preferences
// @access  Private (Student)
const updatePreferences = async (req, res, next) => {
  try {
    const { sleepSchedule, studyHabits, foodPreference, interests } = req.body;

    const student = await Student.findById(req.user._id);
    if (!student) {
      res.status(404);
      throw new Error('Student not found');
    }

    if (sleepSchedule) student.preferences.sleepSchedule = sleepSchedule;
    if (studyHabits) student.preferences.studyHabits = studyHabits;
    if (foodPreference) student.preferences.foodPreference = foodPreference;
    if (interests) student.preferences.interests = interests;

    await student.save();

    res.json({
      success: true,
      message: 'Roommate match preferences successfully updated!',
      preferences: student.preferences
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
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
};

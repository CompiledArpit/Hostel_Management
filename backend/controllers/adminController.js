const Student = require('../models/Student');
const Warden = require('../models/Warden');
const Room = require('../models/Room');
const Payment = require('../models/Payment');
const Complaint = require('../models/Complaint');
const Attendance = require('../models/Attendance');
const LeaveApplication = require('../models/LeaveApplication');
const Notification = require('../models/Notification');
const { notifyUser } = require('../config/socket');

// @desc    Get Big Data Analytics and KPI stats for Dashboard
// @route   GET /api/admin/stats
// @access  Private (Admin)
const getDashboardStats = async (req, res, next) => {
  try {
    // 1. Core KPIs
    const totalStudents = await Student.countDocuments();
    const approvedStudents = await Student.countDocuments({ isApproved: true });
    const totalWardens = await Warden.countDocuments();
    const totalRooms = await Room.countDocuments();
    
    // 2. Room Occupancy Calculations
    const rooms = await Room.find();
    let totalSlots = 0;
    let occupiedSlots = 0;
    rooms.forEach(r => {
      totalSlots += r.capacity;
      occupiedSlots += r.occupied;
    });
    const occupancyRate = totalSlots > 0 ? Math.round((occupiedSlots / totalSlots) * 100) : 0;

    // Occupancy chart by Wing
    const wingOccupancyMap = {};
    rooms.forEach(r => {
      if (!wingOccupancyMap[r.wing]) {
        wingOccupancyMap[r.wing] = { wing: r.wing, capacity: 0, occupied: 0 };
      }
      wingOccupancyMap[r.wing].capacity += r.capacity;
      wingOccupancyMap[r.wing].occupied += r.occupied;
    });
    const wingOccupancyData = Object.values(wingOccupancyMap);

    // 3. Fee Collection Analysis
    const payments = await Payment.find();
    let totalExpected = 0;
    let totalCollected = 0;
    payments.forEach(p => {
      totalExpected += p.amount;
      if (p.status === 'Paid') totalCollected += p.amount;
    });

    // Payment collection trends (by billing cycle month)
    const cycleMap = {};
    payments.forEach(p => {
      if (!cycleMap[p.billingPeriod]) {
        cycleMap[p.billingPeriod] = { period: p.billingPeriod, expected: 0, collected: 0 };
      }
      cycleMap[p.billingPeriod].expected += p.amount;
      if (p.status === 'Paid') {
        cycleMap[p.billingPeriod].collected += p.amount;
      }
    });
    const paymentTrendsData = Object.values(cycleMap);

    // 4. Complaint Analytics
    const complaints = await Complaint.find();
    const totalComplaints = complaints.length;
    const resolvedComplaints = complaints.filter(c => c.status === 'Resolved').length;
    
    const categoryMap = {};
    complaints.forEach(c => {
      categoryMap[c.category] = (categoryMap[c.category] || 0) + 1;
    });
    const complaintCategoryData = Object.entries(categoryMap).map(([name, value]) => ({ name, value }));

    // 5. Attendance Trends
    const attendance = await Attendance.find();
    const totalAttendanceLogs = attendance.length;
    const presentLogs = attendance.filter(a => a.status === 'Present').length;
    const lateLogs = attendance.filter(a => a.status === 'Late').length;
    const absentLogs = attendance.filter(a => a.status === 'Absent').length;

    res.json({
      success: true,
      stats: {
        kpis: {
          totalStudents,
          approvedStudents,
          totalWardens,
          totalRooms,
          occupancyRate,
          totalExpectedFees: totalExpected,
          totalCollectedFees: totalCollected,
          totalComplaints,
          resolvedComplaints
        },
        charts: {
          wingOccupancy: wingOccupancyData,
          paymentTrends: paymentTrendsData,
          complaintCategories: complaintCategoryData,
          attendanceRatio: [
            { name: 'Present', value: presentLogs },
            { name: 'Late', value: lateLogs },
            { name: 'Absent', value: absentLogs }
          ]
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get List of Users (Students, Wardens)
// @route   GET /api/admin/users
// @access  Private (Admin)
const getUsers = async (req, res, next) => {
  try {
    const students = await Student.find().populate('room').select('-password');
    const wardens = await Warden.find().select('-password');
    res.json({ success: true, students, wardens });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new Warden
// @route   POST /api/admin/wardens
// @access  Private (Admin)
const createWarden = async (req, res, next) => {
  try {
    const { name, email, password, hostelWing, shift, phone } = req.body;

    const emailExists = await Warden.findOne({ email });
    if (emailExists) {
      res.status(400);
      throw new Error('Email is already registered under a Warden record');
    }

    const warden = await Warden.create({
      name,
      email,
      password,
      hostelWing,
      shift: shift || 'Flexible',
      phone
    });

    res.status(201).json({
      success: true,
      message: 'New Warden account created successfully!',
      warden: {
        id: warden._id,
        name: warden.name,
        email: warden.email,
        hostelWing: warden.hostelWing
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Approve or Suspend Student Application
// @route   PUT /api/admin/students/:id/approve
// @access  Private (Admin)
const approveStudent = async (req, res, next) => {
  try {
    const { isApproved } = req.body;
    const student = await Student.findById(req.params.id);

    if (!student) {
      res.status(404);
      throw new Error('Student profile not found');
    }

    student.isApproved = isApproved;
    await student.save();

    // Notify Student
    const notif = await Notification.create({
      recipientId: student._id,
      recipientRole: 'student',
      title: isApproved ? 'Account Approved' : 'Account Suspended',
      message: isApproved 
        ? 'Congratulations! Your AURA Smart Hostel account is approved. You can now apply for rooms.' 
        : 'Your account access has been suspended by the administrator.',
      type: 'Alert'
    });
    notifyUser(student._id, notif);

    res.json({
      success: true,
      message: `Student account registration successfully ${isApproved ? 'Approved' : 'Suspended'}!`,
      student
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a Hostel Room
// @route   POST /api/admin/rooms
// @access  Private (Admin)
const createRoom = async (req, res, next) => {
  try {
    const { roomNo, capacity, floor, wing, rent, type, amenities } = req.body;

    const roomExists = await Room.findOne({ roomNo });
    if (roomExists) {
      res.status(400);
      throw new Error('Room number already exists');
    }

    const room = await Room.create({
      roomNo,
      capacity,
      floor,
      wing,
      rent,
      type,
      amenities: amenities || []
    });

    res.status(201).json({
      success: true,
      message: 'New Hostel Room registered in Mongoose records!',
      room
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get All Rooms
// @route   GET /api/admin/rooms
// @access  Private (Admin, Warden)
const getRooms = async (req, res, next) => {
  try {
    const rooms = await Room.find().populate('students', 'name rollNo email');
    res.json({ success: true, rooms });
  } catch (error) {
    next(error);
  }
};

// @desc    Manually Allocate or Relocate Student Room
// @route   PUT /api/admin/allocate-room
// @access  Private (Admin)
const allocateRoom = async (req, res, next) => {
  try {
    const { studentId, roomId } = req.body;

    const student = await Student.findById(studentId);
    if (!student) {
      res.status(404);
      throw new Error('Student profile not found');
    }

    // If student is already in a room, clean up the old room occupants list
    if (student.room) {
      const oldRoom = await Room.findById(student.room);
      if (oldRoom) {
        oldRoom.students = oldRoom.students.filter(id => id.toString() !== studentId);
        oldRoom.occupied = Math.max(0, oldRoom.occupied - 1);
        await oldRoom.save();
      }
    }

    if (!roomId) {
      // Deallocation scenario
      student.room = null;
      await student.save();

      return res.json({
        success: true,
        message: 'Student deallocated from room successfully!',
        student
      });
    }

    const newRoom = await Room.findById(roomId);
    if (!newRoom) {
      res.status(404);
      throw new Error('Target Room not found');
    }

    if (newRoom.occupied >= newRoom.capacity) {
      res.status(400);
      throw new Error('Target Room is fully occupied');
    }

    // Attach student to new room
    newRoom.students.push(studentId);
    newRoom.occupied += 1;
    await newRoom.save();

    student.room = roomId;
    await student.save();

    // Dispatch notification
    const notif = await Notification.create({
      recipientId: student._id,
      recipientRole: 'student',
      title: 'Room Allocation Confirmed',
      message: `You have been allocated Room ${newRoom.roomNo} (${newRoom.wing}, Floor ${newRoom.floor}). Rent: INR ${newRoom.rent}/month.`,
      type: 'Alert'
    });
    notifyUser(student._id, notif);

    res.json({
      success: true,
      message: `Student successfully allocated to Room ${newRoom.roomNo}!`,
      student,
      room: newRoom
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Generate Rent Invoices for a Month (Billing Cycle)
// @route   POST /api/admin/billing
// @access  Private (Admin)
const createBillingCycle = async (req, res, next) => {
  try {
    const { billingPeriod } = req.body; // e.g. "June 2026"

    if (!billingPeriod) {
      res.status(400);
      throw new Error('Please specify a billing period (e.g. "June 2026")');
    }

    // Check if billing cycle has already been initialized
    const cycleExists = await Payment.findOne({ billingPeriod });
    if (cycleExists) {
      res.status(400);
      throw new Error(`Billing cycle for ${billingPeriod} has already been generated.`);
    }

    // Find all approved students who have allocated rooms
    const activeStudents = await Student.find({ isApproved: true, room: { $ne: null } }).populate('room');

    if (activeStudents.length === 0) {
      res.status(404);
      throw new Error('No active students with allocated rooms found to bill');
    }

    const invoices = [];

    for (const student of activeStudents) {
      // Reset student's current monthly payment indicator to pending
      student.feeStatus = 'Pending';
      await student.save();

      const invoice = await Payment.create({
        student: student._id,
        amount: student.room.rent,
        billingPeriod,
        status: 'Pending'
      });

      invoices.push(invoice);

      // Notify Student
      await Notification.create({
        recipientId: student._id,
        recipientRole: 'student',
        title: 'New Fee Invoice',
        message: `Monthly rent invoice of INR ${student.room.rent} has been generated for ${billingPeriod}. Please clear before due date.`,
        type: 'Fee'
      });
    }

    res.status(201).json({
      success: true,
      message: `Billing cycle initialized! Generated ${invoices.length} invoices for ${billingPeriod}.`,
      invoices
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get All Payments (System ledger)
// @route   GET /api/admin/payments
// @access  Private (Admin)
const getAllPayments = async (req, res, next) => {
  try {
    const payments = await Payment.find()
      .populate('student', 'name rollNo email')
      .sort({ createdAt: -1 });
    res.json({ success: true, payments });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a User Profile
// @route   DELETE /api/admin/users/:id
// @access  Private (Admin)
const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { role } = req.query;

    if (!role) {
      res.status(400);
      throw new Error('Please specify user role to delete');
    }

    if (role === 'student') {
      const student = await Student.findById(id);
      if (student && student.room) {
        // Deallocate room slots
        const room = await Room.findById(student.room);
        if (room) {
          room.students = room.students.filter(sid => sid.toString() !== id);
          room.occupied = Math.max(0, room.occupied - 1);
          await room.save();
        }
      }
      await Student.findByIdAndDelete(id);
    } else if (role === 'warden') {
      await Warden.findByIdAndDelete(id);
    } else {
      res.status(400);
      throw new Error('Invalid deletion parameters');
    }

    res.json({ success: true, message: 'User record permanently purged from database' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardStats,
  getUsers,
  createWarden,
  approveStudent,
  createRoom,
  getRooms,
  allocateRoom,
  createBillingCycle,
  getAllPayments,
  deleteUser
};

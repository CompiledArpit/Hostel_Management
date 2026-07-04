const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

// Models
const Student = require('../models/Student');
const Warden = require('../models/Warden');
const Admin = require('../models/Admin');
const Room = require('../models/Room');
const Payment = require('../models/Payment');
const Complaint = require('../models/Complaint');
const Attendance = require('../models/Attendance');
const LeaveApplication = require('../models/LeaveApplication');
const Notification = require('../models/Notification');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../.env') });

const seedData = async () => {
  try {
    console.log('Connecting to database for seeding...');
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/smart-hostel');
    console.log('Mongoose connected! Purging collections...');

    // Clear previous logs
    await Student.deleteMany();
    await Warden.deleteMany();
    await Admin.deleteMany();
    await Room.deleteMany();
    await Payment.deleteMany();
    await Complaint.deleteMany();
    await Attendance.deleteMany();
    await LeaveApplication.deleteMany();
    await Notification.deleteMany();

    console.log('Collections cleared. Generating system Admin and Wardens...');

    // 1. Create Default Admin
    const admin = await Admin.create({
      name: 'AURA System Administrator',
      email: 'admin@aura.com',
      password: 'admin123' // Hashes automatically via Schema hooks
    });
    console.log('- Default Admin: admin@aura.com / admin123');

    // 2. Create Default Wardens
    const wardenA = await Warden.create({
      name: 'Sarah Connor',
      email: 'wardena@aura.com',
      password: 'warden123',
      hostelWing: 'Wing A',
      shift: 'Day',
      phone: '+91 9876543210'
    });
    const wardenB = await Warden.create({
      name: 'John Connor',
      email: 'wardenb@aura.com',
      password: 'warden123',
      hostelWing: 'Wing B',
      shift: 'Night',
      phone: '+91 9876543211'
    });
    console.log('- Default Warden (Wing A): wardena@aura.com / warden123');
    console.log('- Default Warden (Wing B): wardenb@aura.com / warden123');

    // 3. Create Rooms
    console.log('Generating Hostel Rooms...');
    const roomsData = [
      { roomNo: 'A-101', capacity: 1, floor: 1, wing: 'Wing A', rent: 8000, type: 'Single', amenities: ['AC', 'Attached Bath', 'Balcony'] },
      { roomNo: 'A-102', capacity: 2, floor: 1, wing: 'Wing A', rent: 6000, type: 'Double', amenities: ['AC', 'Attached Bath', 'High Speed Wifi'] },
      { roomNo: 'A-201', capacity: 2, floor: 2, wing: 'Wing A', rent: 5000, type: 'Double', amenities: ['High Speed Wifi', 'Study Table'] },
      { roomNo: 'B-101', capacity: 2, floor: 1, wing: 'Wing B', rent: 6000, type: 'Double', amenities: ['AC', 'Attached Bath', 'Balcony'] },
      { roomNo: 'B-102', capacity: 4, floor: 1, wing: 'Wing B', rent: 4000, type: 'Quad', amenities: ['Attached Bath', 'High Speed Wifi'] },
      { roomNo: 'B-201', capacity: 4, floor: 2, wing: 'Wing B', rent: 3500, type: 'Quad', amenities: ['High Speed Wifi', 'Study Table'] }
    ];
    const createdRooms = await Room.insertMany(roomsData);
    console.log(`- Created ${createdRooms.length} rooms`);

    // 4. Create Students
    console.log('Generating Student User Accounts...');
    const studentsData = [
      {
        name: 'Arpit Verma',
        email: 'arpit@aura.com',
        password: 'student123',
        rollNo: '2026CS01',
        isApproved: true,
        preferences: { sleepSchedule: 'Night Owl', studyHabits: 'Quiet Space', foodPreference: 'Veg', interests: ['Coding', 'Gaming', 'Reading'] }
      },
      {
        name: 'Jane Doe',
        email: 'jane@aura.com',
        password: 'student123',
        rollNo: '2026CS02',
        isApproved: true,
        preferences: { sleepSchedule: 'Early Bird', studyHabits: 'Group Study', foodPreference: 'Non-Veg', interests: ['Sports', 'Music'] }
      },
      {
        name: 'Alex Johnson',
        email: 'alex@aura.com',
        password: 'student123',
        rollNo: '2026EC01',
        isApproved: true,
        preferences: { sleepSchedule: 'Flexible', studyHabits: 'Flexible', foodPreference: 'No Preference', interests: ['Coding', 'Gaming'] }
      },
      {
        name: 'David Smith',
        email: 'david@aura.com',
        password: 'student123',
        rollNo: '2026ME03',
        isApproved: false, // Pending applicant
        preferences: { sleepSchedule: 'Night Owl', studyHabits: 'Group Study', foodPreference: 'Veg', interests: ['Anime', 'Reading'] }
      }
    ];

    const createdStudents = [];
    for (const data of studentsData) {
      data.qrCode = `AURA_STU_${data.rollNo}_${Date.now()}`;
      const student = await Student.create(data);
      createdStudents.push(student);
    }
    console.log(`- Created ${createdStudents.length} student profiles: arpit@aura.com / student123`);

    // Allocate rooms to first 3 students
    const roomA101 = createdRooms[0];
    const roomA102 = createdRooms[1];
    const roomB101 = createdRooms[3];

    // Student 1 (Arpit) in Room A-101
    createdStudents[0].room = roomA101._id;
    createdStudents[0].feeStatus = 'Paid';
    await createdStudents[0].save();
    roomA101.students.push(createdStudents[0]._id);
    roomA101.occupied = 1;
    await roomA101.save();

    // Student 2 (Jane) in Room A-102
    createdStudents[1].room = roomA102._id;
    createdStudents[1].feeStatus = 'Pending';
    await createdStudents[1].save();
    roomA102.students.push(createdStudents[1]._id);
    roomA102.occupied = 1;
    await roomA102.save();

    // Student 3 (Alex) in Room B-101
    createdStudents[2].room = roomB101._id;
    createdStudents[2].feeStatus = 'Paid';
    await createdStudents[2].save();
    roomB101.students.push(createdStudents[2]._id);
    roomB101.occupied = 1;
    await roomB101.save();

    console.log('- Allocated students to rooms.');

    // 5. Generate Payments Ledger
    console.log('Generating billing invoices...');
    const paymentsData = [
      { student: createdStudents[0]._id, amount: 8000, billingPeriod: 'May 2026', status: 'Paid', paymentMethod: 'UPI', transactionId: 'TXN_AURA_112233', paidAt: new Date() },
      { student: createdStudents[0]._id, amount: 8000, billingPeriod: 'April 2026', status: 'Paid', paymentMethod: 'Credit/Debit Card', transactionId: 'TXN_AURA_445566', paidAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
      { student: createdStudents[1]._id, amount: 6000, billingPeriod: 'May 2026', status: 'Pending' },
      { student: createdStudents[1]._id, amount: 6000, billingPeriod: 'April 2026', status: 'Paid', paymentMethod: 'UPI', transactionId: 'TXN_AURA_778899', paidAt: new Date(Date.now() - 28 * 24 * 60 * 60 * 1000) },
      { student: createdStudents[2]._id, amount: 6000, billingPeriod: 'May 2026', status: 'Paid', paymentMethod: 'Netbanking', transactionId: 'TXN_AURA_998811', paidAt: new Date() }
    ];
    await Payment.insertMany(paymentsData);
    console.log('- Payment records generated.');

    // 6. Generate Maintenance Complaints
    console.log('Generating Maintenance Grievances...');
    const complaintsData = [
      { student: createdStudents[0]._id, title: 'Bathroom tap water leakage', description: 'The tap in room A-101 bathroom has continuous water leaking. Please repair immediately.', category: 'Plumbing', priority: 'Medium', status: 'In Progress' },
      { student: createdStudents[1]._id, title: 'Wi-Fi keeps dropping out', description: 'The connection is highly unstable on floor 1, Wing A. Speed drops to zero repeatedly.', category: 'Internet', priority: 'Medium', status: 'Submitted' },
      { student: createdStudents[2]._id, title: 'Ceiling fan emitting sparks', description: 'Whenever I toggle speed 3 on room B-101 ceiling fan, it makes a rattling noise and sparks are emitted.', category: 'Electrical', priority: 'High', status: 'Resolved', responseNotes: 'Technician dispatched. Fan motor replaced on 20th May.' }
    ];
    await Complaint.insertMany(complaintsData);
    console.log('- Complaints generated.');

    // 7. Generate Daily Attendance Logs
    console.log('Generating attendance histories...');
    const attendanceLogs = [];
    const dateToday = new Date();
    
    for (let i = 0; i < 7; i++) {
      const logDate = new Date();
      logDate.setDate(dateToday.getDate() - i);
      
      attendanceLogs.push({ date: logDate, student: createdStudents[0]._id, status: 'Present', markedBy: 'Sarah Connor' });
      attendanceLogs.push({ date: logDate, student: createdStudents[1]._id, status: i === 2 ? 'Absent' : 'Present', markedBy: 'Sarah Connor' });
      attendanceLogs.push({ date: logDate, student: createdStudents[2]._id, status: i === 5 ? 'Late' : 'Present', markedBy: 'John Connor' });
    }
    await Attendance.insertMany(attendanceLogs);
    console.log('- Attendance logs generated.');

    // 8. Generate Leave Applications
    console.log('Generating outbound leaves...');
    const leavesData = [
      { student: createdStudents[0]._id, startDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), endDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), reason: 'Attending hackathon in neighboring city.', status: 'Pending' },
      { student: createdStudents[1]._id, startDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), endDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), reason: 'Visiting family for weekend wedding.', status: 'Approved', comments: 'Approved by Warden Sarah Connor. Stay safe.', approvedBy: 'Sarah Connor' }
    ];
    await LeaveApplication.insertMany(leavesData);
    console.log('- Leave requests generated.');

    // 9. Generate Notification Logs
    console.log('Generating initial System Notifications...');
    const notifsData = [
      { recipientRole: 'all', title: 'System Scheduled Maintenance', message: 'AURA AI Central systems will undergo standard security patches on Sunday at 02:00 AM. Minimal downtime expected.', type: 'Alert' },
      { recipientId: createdStudents[0]._id, recipientRole: 'student', title: 'Leave Status Update', message: 'Your leave application from 25th May has been submitted and is in review queue.', type: 'Leave' }
    ];
    await Notification.insertMany(notifsData);
    console.log('- Initial Notifications created.');

    console.log('==================================================');
    console.log(' Mongoose Database Seeding Completed Successfully! ');
    console.log('==================================================');
    process.exit(0);
  } catch (error) {
    console.error('Database seeding failed!', error);
    process.exit(1);
  }
};

seedData();

const mongoose = require('mongoose');

const leaveApplicationSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  reason: { type: String, required: true },
  status: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending' },
  comments: { type: String, default: '' },
  approvedBy: { type: String, default: '' }, // Warden's name/email who handled it
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('LeaveApplication', leaveApplicationSchema);

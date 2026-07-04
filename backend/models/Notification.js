const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  recipientId: { type: mongoose.Schema.Types.ObjectId, default: null }, // Null means global or role-wide
  recipientRole: { type: String, enum: ['student', 'warden', 'admin', 'all'], default: 'all' },
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: { type: String, enum: ['Alert', 'Leave', 'Complaint', 'Fee', 'Emergency'], default: 'Alert' },
  isRead: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Notification', notificationSchema);

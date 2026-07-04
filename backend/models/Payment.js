const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  amount: { type: Number, required: true },
  paymentMethod: { type: String, enum: ['UPI', 'Credit/Debit Card', 'Netbanking'], default: 'UPI' },
  transactionId: { type: String, default: '' },
  status: { type: String, enum: ['Paid', 'Pending', 'Failed'], default: 'Pending' },
  billingPeriod: { type: String, required: true }, // e.g. "May 2026"
  paidAt: { type: Date },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Payment', paymentSchema);

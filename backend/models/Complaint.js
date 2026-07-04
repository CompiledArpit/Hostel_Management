const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  category: { type: String, required: true, default: 'Others' }, // e.g. "Plumbing", "Electrical", "Mess", "Internet"
  priority: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' }, // Analyzed by AI
  status: { type: String, enum: ['Submitted', 'In Progress', 'Resolved'], default: 'Submitted' },
  feedbackRating: { type: Number, min: 1, max: 5, default: null },
  responseNotes: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Complaint', complaintSchema);

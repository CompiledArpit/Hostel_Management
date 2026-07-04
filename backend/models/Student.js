const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const studentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, default: 'student' },
  rollNo: { type: String, required: true, unique: true },
  room: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', default: null },
  isApproved: { type: Boolean, default: false },
  feeStatus: { type: String, enum: ['Paid', 'Pending'], default: 'Pending' },
  qrCode: { type: String, default: '' },
  
  // Preference parameters for AI Roommate Matching
  preferences: {
    sleepSchedule: { type: String, enum: ['Early Bird', 'Night Owl', 'Flexible'], default: 'Flexible' },
    studyHabits: { type: String, enum: ['Quiet Space', 'Group Study', 'Flexible'], default: 'Flexible' },
    foodPreference: { type: String, enum: ['Veg', 'Non-Veg', 'No Preference'], default: 'No Preference' },
    interests: [{ type: String }] // e.g. ["Gaming", "Coding", "Reading", "Sports"]
  },
  
  createdAt: { type: Date, default: Date.now }
});

// Hash password before saving
studentSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password
studentSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('Student', studentSchema);

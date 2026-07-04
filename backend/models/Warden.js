const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const wardenSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, default: 'warden' },
  hostelWing: { type: String, required: true }, // e.g. "Wing A", "Wing B"
  shift: { type: String, enum: ['Day', 'Night', 'Flexible'], default: 'Flexible' },
  phone: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

// Hash password before saving
wardenSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password
wardenSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('Warden', wardenSchema);

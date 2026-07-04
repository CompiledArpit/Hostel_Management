const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
  roomNo: { type: String, required: true, unique: true },
  capacity: { type: Number, required: true },
  occupied: { type: Number, default: 0 },
  floor: { type: Number, required: true },
  wing: { type: String, required: true }, // e.g., "Wing A", "Wing B"
  rent: { type: Number, required: true },
  type: { type: String, enum: ['Single', 'Double', 'Triple', 'Quad'], required: true },
  amenities: [{ type: String }], // e.g., ["AC", "Attached Bath", "High Speed Wifi", "Balcony"]
  students: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Student' }],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Room', roomSchema);

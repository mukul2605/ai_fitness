const mongoose = require('mongoose');

const workoutLogSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  date: {
    type: Date,
    required: true,
    default: Date.now
  },
  exerciseType: {
    type: String,
    required: true
  },
  durationMinutes: {
    type: Number,
    required: true,
    min: 1,
    max: 600
  },
  intensity: {
    type: String,
    enum: ['low', 'moderate', 'high'],
    required: true
  },
  notes: String
}, {
  timestamps: true
});

workoutLogSchema.index({ userId: 1, date: -1 });

module.exports = mongoose.model('WorkoutLog', workoutLogSchema);

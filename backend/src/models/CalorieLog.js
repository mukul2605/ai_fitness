const mongoose = require('mongoose');

const calorieLogSchema = new mongoose.Schema({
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
  mealName: {
    type: String,
    required: true
  },
  calories: {
    type: Number,
    required: true,
    min: 0,
    max: 5000
  },
  proteinGrams: {
    type: Number,
    min: 0,
    default: 0
  },
  carbsGrams: {
    type: Number,
    min: 0,
    default: 0
  },
  fatGrams: {
    type: Number,
    min: 0,
    default: 0
  }
}, {
  timestamps: true
});

calorieLogSchema.index({ userId: 1, date: -1 });

module.exports = mongoose.model('CalorieLog', calorieLogSchema);

const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true
  },
  age: {
    type: Number,
    min: 13,
    max: 120
  },
  height: {
    type: Number,
    min: 100,
    max: 250
  },
  currentWeight: {
    type: Number,
    min: 30,
    max: 300
  },
  gender: {
    type: String,
    enum: ['male', 'female', 'other']
  },
  goal: {
    type: String,
    enum: ['fat_loss', 'muscle_gain', 'maintain'],
    default: 'maintain'
  }
}, {
  timestamps: true
});

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);

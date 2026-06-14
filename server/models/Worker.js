const mongoose = require('mongoose');

const WorkerSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  language: {
    type: String,
    enum: ['en', 'hi'],
    default: 'hi'
  },
  skills: [{
    type: String
  }],
  experience: {
    type: Number,
    default: 0
  },
  quizCompleted: {
    type: Boolean,
    default: false
  },
  portfolio: [{
    type: String // base64 string representing images of completed work
  }],
  ratings: [{
    rating: Number,
    comment: String,
    contractor: String,
    date: { type: Date, default: Date.now }
  }],
  isFresher: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

module.exports = mongoose.models.Worker || mongoose.model('Worker', WorkerSchema);

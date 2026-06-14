const mongoose = require('mongoose');

const VacancySchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  company: {
    type: String,
    required: true
  },
  wage: {
    type: Number,
    required: true
  },
  location: {
    type: String,
    required: true
  },
  expectations: {
    type: String,
    required: true
  },
  vacanciesCount: {
    type: Number,
    default: 1
  },
  openToFreshers: {
    type: Boolean,
    default: true
  },
  applicants: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Worker'
  }]
}, { timestamps: true });

module.exports = mongoose.models.Vacancy || mongoose.model('Vacancy', VacancySchema);

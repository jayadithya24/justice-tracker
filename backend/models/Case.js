const mongoose = require('mongoose');

const CaseSchema = new mongoose.Schema({
  caseNumber: {
    type: String,
    required: true,
    unique: true
  },
  title: {
    type: String,
    required: true
  },
  description: String,
  type: {
    type: String,
    enum: ['Civil', 'Criminal', 'Consumer', 'Family', 'Other'],
    required: true
  },
  status: {
    type: String,
    enum: ['Filed', 'Under Investigation', 'In Court', 'Judgment Pending', 'Closed'],
    default: 'Filed'
  },
  courtName: String,
  judgeName: String,
  filingDate: {
    type: Date,
    default: Date.now
  },
  nextHearing: Date,
  parties: {
    type: {
      petitioner: {
        name: String,
        contact: String,
        lawyer: String
      },
      respondent: {
        name: String,
        contact: String,
        lawyer: String
      }
    },
    default: {}
  },
  documents: [{
    name: { type: String },
    url: { type: String },
    uploadedAt: { type: Date, default: Date.now }
  }],
  hearings: [{
    date: { type: Date },
    proceedings: { type: String },
    nextDate: { type: Date },
    notes: { type: String }
  }],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Case', CaseSchema);
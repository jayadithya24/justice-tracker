const mongoose = require('mongoose');

const ComplaintSchema = new mongoose.Schema({
  complaintId: {
    type: String,
    unique: true
  },
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  category: {
    type: String,
    enum: ['Infrastructure', 'Healthcare', 'Education', 'Public Safety', 'Environment', 'Other'],
    required: true
  },
  status: {
    type: String,
    enum: ['Pending', 'Under Review', 'In Progress', 'Resolved', 'Rejected'],
    default: 'Pending'
  },
  priority: {
    type: String,
    enum: ['Low', 'Medium', 'High', 'Critical'],
    default: 'Medium'
  },
  location: {
    type: {
      address: String,
      city: String,
      pincode: String
    },
    default: {}
  },
  attachments: [String],
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  remarks: [{
    text: { type: String },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    createdAt: { type: Date, default: Date.now }
  }],
  resolvedAt: Date,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Generate unique complaint ID
ComplaintSchema.pre('save', async function(next) {
  if (!this.complaintId) {
    const count = await mongoose.model('Complaint').countDocuments();
    this.complaintId = 'CMP' + String(count + 1).padStart(6, '0');
  }
  return next();
});

module.exports = mongoose.model('Complaint', ComplaintSchema);
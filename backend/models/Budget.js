const mongoose = require('mongoose');

const BudgetSchema = new mongoose.Schema({
  fiscalYear: {
    type: String,
    required: true
  },
  department: {
    type: String,
    required: true
  },
  allocated: {
    type: Number,
    required: true
  },
  spent: {
    type: Number,
    default: 0
  },
  remaining: Number,
  items: [{
    category: { type: String },
    allocated: { type: Number },
    spent: { type: Number },
    description: { type: String }
  }],
  transactions: [{
    date: { type: Date },
    amount: { type: Number },
    description: { type: String },
    vendor: { type: String },
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  }],
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

BudgetSchema.pre('save', function(next) {
  this.remaining = this.allocated - this.spent;
  return next();
});

module.exports = mongoose.model('Budget', BudgetSchema);
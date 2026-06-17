const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  leaseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Lease', required: true },
  amount: { type: Number, required: true },
  paymentDate: { type: Date, default: Date.now },
  paymentType: { type: String, enum: ['RENT', 'SECURITY_DEPOSIT', 'MAINTENANCE'], required: true },
  paymentStatus: { type: String, enum: ['SUCCESS', 'FAILED', 'PENDING'], default: 'PENDING' },
  transactionId: { type: String, unique: true, sparse: true },
  upiReference: { type: String }
}, {
  timestamps: true
});

paymentSchema.index({ leaseId: 1, paymentStatus: 1 });
const Payment = mongoose.model('Payment', paymentSchema);
module.exports = Payment;

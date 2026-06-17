const mongoose = require('mongoose');

const leaseSchema = new mongoose.Schema({
  listingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Listing', required: true },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  landlordId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  monthlyRentAmount: { type: Number, required: true },
  incrementPercentage: { type: Number, default: 0 },
  agreementUrl: { type: String },
  status: { type: String, enum: ['DRAFT', 'ACTIVE', 'EXPIRED', 'TERMINATED'], default: 'DRAFT' }
}, {
  timestamps: true
});

leaseSchema.index({ landlordId: 1, status: 1 });
leaseSchema.index({ tenantId: 1, status: 1 });

const Lease = mongoose.model('Lease', leaseSchema);
module.exports = Lease;

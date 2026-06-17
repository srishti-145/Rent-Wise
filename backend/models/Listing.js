const mongoose = require('mongoose');

const listingSchema = new mongoose.Schema({
  propertyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Property',
    required: true
  },
  city: { type: String, required: true, lowercase: true, trim: true },
  bhkConfig: { type: String, enum: ['1RK', '1BHK', '2BHK', '3BHK', '4BHK', '4+BHK'], required: true },
  monthlyRent: { type: Number, required: true },
  securityDeposit: { type: Number, required: true },
  securityDepositMonths: { type: Number },
  maintenanceCharges: { type: Number, default: 0 },
  maintenanceType: { type: String, enum: ['INCLUDED', 'EXTRA'], required: true },
  noticePeriodDays: { type: Number, default: 30 },
  lockInPeriodMonths: { type: Number, default: 0 },
  availableFrom: { type: Date, required: true },
  preferredTenants: { type: String, enum: ['ANY', 'FAMILY', 'BACHELORS'], default: 'ANY' },
  vegOnly: { type: Boolean, default: false },
  petsAllowed: { type: Boolean, default: false },
  status: { type: String, enum: ['ACTIVE', 'RENTED', 'INACTIVE'], default: 'ACTIVE' }
}, {
  timestamps: true
});

listingSchema.index({ city: 1, status: 1, bhkConfig: 1, monthlyRent: 1 });
listingSchema.index({ status: 1 });

const Listing = mongoose.model('Listing', listingSchema);
module.exports = Listing;

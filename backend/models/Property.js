const mongoose = require('mongoose');

const propertySchema = new mongoose.Schema({
  ownerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  propertyType: {
    type: String,
    enum: ['APARTMENT', 'PG', 'INDEPENDENT_HOUSE'],
    required: true
  },
  bhkConfig: {
    type: String,
    enum: ['1RK', '1BHK', '2BHK', '3BHK', '4BHK', '4+BHK'],
    required: true
  },
  furnishing: {
    type: String,
    enum: ['UNFURNISHED', 'SEMI_FURNISHED', 'FULLY_FURNISHED'],
    required: true
  },
  areaSqft: {
    type: Number,
    required: true
  },
  floorNumber: { type: Number },
  totalFloors: { type: Number },
  location: {
    addressLine1: { type: String, required: true },
    addressLine2: { type: String },
    locality: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    pincode: { type: String, required: true },
    coordinates: {
  type: { type: String, enum: ['Point'], default: 'Point' },
  coordinates: { type: [Number], default: [77.0895, 28.5355] }
}
},
  amenities: [{ type: String }]
}, {
  timestamps: true
});

propertySchema.index({ 'location.coordinates': '2dsphere' });
const Property = mongoose.model('Property', propertySchema);
module.exports = Property;

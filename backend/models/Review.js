const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  reviewerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  targetId: { type: mongoose.Schema.Types.ObjectId, required: true, refPath: 'targetTypeModel' },
  targetType: { type: String, enum: ['LANDLORD', 'PROPERTY', 'TENANT'], required: true },
  targetTypeModel: { type: String, required: true, enum: ['User', 'Property'] },
  rating: { type: Number, min: 1, max: 5, required: true },
  comment: { type: String, trim: true }
}, {
  timestamps: true
});

reviewSchema.pre('validate', function(next) {
  if (this.targetType === 'LANDLORD' || this.targetType === 'TENANT') {
    this.targetTypeModel = 'User';
  } else if (this.targetType === 'PROPERTY') {
    this.targetTypeModel = 'Property';
  }
  next();
});

reviewSchema.index({ targetId: 1, targetType: 1 });
const Review = mongoose.model('Review', reviewSchema);
module.exports = Review;

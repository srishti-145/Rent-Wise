const mongoose = require('mongoose');

const shortlistSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  listingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Listing', required: true }
}, {
  timestamps: true
});

shortlistSchema.index({ userId: 1, listingId: 1 }, { unique: true });
const Shortlist = mongoose.model('Shortlist', shortlistSchema);
module.exports = Shortlist;

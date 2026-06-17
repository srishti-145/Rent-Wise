const connectDB = require('../config/db');
const User = require('./User');
const Property = require('./Property');
const Listing = require('./Listing');
const Lease = require('./Lease');
const Payment = require('./Payment');
const Shortlist = require('./Shortlist');
const Review = require('./Review');

module.exports = {
  connectDB,
  User,
  Property,
  Listing,
  Lease,
  Payment,
  Shortlist,
  Review
};

const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const Payment = require('../models/Payment');
const Lease = require('../models/Lease');

// Get all payments for a landlord (protected)
router.get('/landlord', protect, async (req, res) => {
  try {
    // 1. Find all leases for this landlord
    const leases = await Lease.find({ landlordId: req.user._id });
    const leaseIds = leases.map(lease => lease._id);
    
    // 2. Find all payments for those leases
    const payments = await Payment.find({ leaseId: { $in: leaseIds } })
      .populate({
        path: 'leaseId',
        populate: {
          path: 'listingId',
          populate: { path: 'propertyId' }
        }
      })
      .sort({ paymentDate: -1 });
    
    res.json(payments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

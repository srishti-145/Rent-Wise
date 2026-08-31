const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const Lease = require('../models/Lease');
const Listing = require('../models/Listing');

// Get all leases for a landlord (protected)
router.get('/landlord', protect, async (req, res) => {
  try {
    const leases = await Lease.find({ landlordId: req.user._id })
      .populate({
        path: 'listingId',
        populate: { path: 'propertyId' }
      })
      .populate('tenantId', 'fullName email phone');
    
    res.json(leases);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update lease status (protected)
router.put('/:id/status', protect, async (req, res) => {
  try {
    const lease = await Lease.findById(req.params.id);
    if (!lease) return res.status(404).json({ message: 'Lease not found' });
    
    if (lease.landlordId.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    
    lease.status = req.body.status;
    await lease.save();
    
    res.json(lease);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

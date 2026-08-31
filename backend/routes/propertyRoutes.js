const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const Property = require('../models/Property');
const Listing = require('../models/Listing');

// ─── Create property (protected) ─────────────────────────────────────────────
router.post('/', protect, async (req, res) => {
  try {
    const property = await Property.create({
      ...req.body,
      ownerId: req.user._id
    });
    const listing = await Listing.create({
      propertyId: property._id,
      city: req.body.location.city,
      bhkConfig: req.body.bhkConfig,
      monthlyRent: req.body.monthlyRent,
      securityDeposit: req.body.securityDeposit,
      maintenanceCharges: req.body.maintenanceCharges || 0,
      maintenanceType: req.body.maintenanceType || 'EXTRA',
      availableFrom: req.body.availableFrom,
      status: 'ACTIVE'
    });
    res.status(201).json({ property, listing });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ─── Get single listing by ID (PUBLIC) — MUST be before GET / ────────────────
router.get('/:id', async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id)
      .populate('propertyId');

    if (!listing || !listing.propertyId) {
      return res.status(404).json({ message: 'Property not found' });
    }

    res.json(listing);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ─── Get all properties with filters (PUBLIC) ────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const { city, bhkConfig, minRent, maxRent, furnishing, ownerId } = req.query;

    let propertyFilter = {};
    if (city) propertyFilter['location.city'] = city;
    if (bhkConfig) propertyFilter.bhkConfig = bhkConfig;
    if (furnishing) propertyFilter.furnishing = furnishing;
    if (ownerId) propertyFilter.ownerId = ownerId;

    let listingFilter = {};
    if (minRent || maxRent) {
      listingFilter.monthlyRent = {};
      if (minRent) listingFilter.monthlyRent.$gte = Number(minRent);
      if (maxRent) listingFilter.monthlyRent.$lte = Number(maxRent);
    }
    if (!ownerId) listingFilter.status = 'ACTIVE';

    const listings = await Listing.find(listingFilter)
      .populate({ path: 'propertyId', match: propertyFilter });

    const result = listings.filter(l => l.propertyId !== null);
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ─── Update property (protected) ─────────────────────────────────────────────
router.put('/:id', protect, async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) return res.status(404).json({ message: 'Property not found' });
    if (property.ownerId.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    const updatedProperty = await Property.findByIdAndUpdate(req.params.id, req.body, { new: true });
    const listingUpdate = {};
    if (req.body.monthlyRent) listingUpdate.monthlyRent = req.body.monthlyRent;
    if (req.body.status) listingUpdate.status = req.body.status;
    let listing = null;
    if (Object.keys(listingUpdate).length > 0) {
      listing = await Listing.findOneAndUpdate({ propertyId: property._id }, listingUpdate, { new: true });
    } else {
      listing = await Listing.findOne({ propertyId: property._id });
    }
    res.json({ property: updatedProperty, listing });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ─── Delete property (protected) ─────────────────────────────────────────────
router.delete('/:id', protect, async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) return res.status(404).json({ message: 'Property not found' });
    if (property.ownerId.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }
    await Property.findByIdAndDelete(req.params.id);
    await Listing.findOneAndDelete({ propertyId: property._id });
    res.json({ message: 'Property removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
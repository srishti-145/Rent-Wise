const express = require('express');
const router = express.Router();
const PDFDocument = require('pdfkit');
const { protect } = require('../middleware/authMiddleware');
const Lease = require('../models/Lease');
const User = require('../models/User');
const Listing = require('../models/Listing');
const Property = require('../models/Property');

router.get('/lease/:leaseId', protect, async (req, res) => {
  try {
    const lease = await Lease.findById(req.params.leaseId)
      .populate('tenantId', 'fullName email phone')
      .populate('landlordId', 'fullName email phone')
      .populate({
        path: 'listingId',
        populate: { path: 'propertyId' }
      });

    if (!lease) return res.status(404).json({ message: 'Lease not found' });

    const userId = req.user._id.toString();
    if (lease.tenantId._id.toString() !== userId && lease.landlordId._id.toString() !== userId) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    const property = lease.listingId?.propertyId;
    const listing  = lease.listingId;

    // ── Create PDF ──────────────────────────────────────────────────
    const doc = new PDFDocument({ margin: 50, size: 'A4' });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=RentWise_Lease_${lease._id}.pdf`);
    doc.pipe(res);

    // Header
    doc.rect(0, 0, 612, 80).fill('#0A1A12');
    doc.fillColor('white').fontSize(24).font('Helvetica-Bold')
       .text('RENTWISE', 50, 20);
    doc.fontSize(10).font('Helvetica')
       .text('Zero Brokerage Rental Platform', 50, 50);
    doc.fontSize(10).text('www.rentwise.in', 400, 35);

    doc.moveDown(3);

    // Title
    doc.fillColor('#0A1A12').fontSize(18).font('Helvetica-Bold')
       .text('RESIDENTIAL LEASE AGREEMENT', { align: 'center' });
    doc.moveDown(0.5);
    doc.fillColor('#666').fontSize(10).font('Helvetica')
       .text(`Agreement ID: RW-${lease._id.toString().slice(-8).toUpperCase()}`, { align: 'center' });
    doc.text(`Generated on: ${new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}`, { align: 'center' });

    doc.moveDown(1.5);
    doc.moveTo(50, doc.y).lineTo(562, doc.y).strokeColor('#E2E8F0').lineWidth(1).stroke();
    doc.moveDown(1);

    // Section helper
    const section = (title) => {
      doc.moveDown(0.5);
      doc.rect(50, doc.y, 512, 28).fill('#F8FAFC');
      doc.fillColor('#0A1A12').fontSize(11).font('Helvetica-Bold')
         .text(title, 60, doc.y - 20);
      doc.moveDown(0.8);
    };

    // Row helper
    const row = (label, value) => {
      doc.fillColor('#666').fontSize(10).font('Helvetica')
         .text(label, 60, doc.y, { continued: true, width: 200 });
      doc.fillColor('#1A1A1A').font('Helvetica-Bold')
         .text(value || 'N/A', { align: 'left' });
      doc.moveDown(0.4);
    };

    // ── PARTY DETAILS ──
    section('1. PARTIES TO THE AGREEMENT');
    row('Landlord Name:', lease.landlordId?.fullName);
    row('Landlord Email:', lease.landlordId?.email);
    row('Landlord Phone:', lease.landlordId?.phone);
    doc.moveDown(0.4);
    row('Tenant Name:', lease.tenantId?.fullName);
    row('Tenant Email:', lease.tenantId?.email);
    row('Tenant Phone:', lease.tenantId?.phone);

    // ── PROPERTY DETAILS ──
    section('2. PROPERTY DETAILS');
    row('Property Title:', property?.title);
    row('Address:', `${property?.location?.addressLine1}, ${property?.location?.locality}`);
    row('City / State:', `${property?.location?.city}, ${property?.location?.state}`);
    row('Pincode:', property?.location?.pincode);
    row('Configuration:', property?.bhkConfig);
    row('Furnishing:', property?.furnishing?.replace(/_/g, ' '));
    row('Area:', `${property?.areaSqft} sq ft`);

    // ── FINANCIAL TERMS ──
    section('3. FINANCIAL TERMS');
    row('Monthly Rent:', `₹${listing?.monthlyRent?.toLocaleString('en-IN')}`);
    row('Security Deposit:', `₹${listing?.securityDeposit?.toLocaleString('en-IN')}`);
    row('Maintenance Charges:', `₹${listing?.maintenanceCharges || 0}`);
    row('Maintenance Type:', listing?.maintenanceType);

    // ── LEASE TERMS ──
    section('4. LEASE PERIOD');
    row('Start Date:', lease.startDate ? new Date(lease.startDate).toLocaleDateString('en-IN') : 'N/A');
    row('End Date:', lease.endDate ? new Date(lease.endDate).toLocaleDateString('en-IN') : 'N/A');
    row('Monthly Rent (Agreed):', `₹${lease.monthlyRentAmount?.toLocaleString('en-IN')}`);
    row('Notice Period:', `${listing?.noticePeriodDays || 30} Days`);

    // ── TERMS & CONDITIONS ──
    section('5. TERMS & CONDITIONS');
    doc.moveDown(0.3);
    const terms = [
      '1. The tenant shall pay rent on or before the 5th of every month.',
      '2. The security deposit shall be refunded within 30 days of vacating the property, subject to deductions for damages.',
      '3. The tenant shall not sublet the property without prior written consent of the landlord.',
      '4. The tenant shall maintain the property in good condition and report any damages immediately.',
      '5. The tenant shall not carry out any structural modifications to the property.',
      '6. Either party may terminate this agreement by giving the agreed notice period in writing.',
      '7. This agreement is governed by the laws of India and the Rent Control Act applicable in the state.',
      '8. Any disputes shall be resolved through mutual discussion or appropriate legal channels.',
    ];
    terms.forEach(term => {
      doc.fillColor('#444').fontSize(9).font('Helvetica').text(term, 60, doc.y, { width: 490 });
      doc.moveDown(0.4);
    });

    // ── SIGNATURE SECTION ──
    doc.moveDown(1);
    doc.moveTo(50, doc.y).lineTo(562, doc.y).strokeColor('#E2E8F0').lineWidth(1).stroke();
    doc.moveDown(1);

    doc.fillColor('#0A1A12').fontSize(11).font('Helvetica-Bold')
       .text('6. SIGNATURES', 60);
    doc.moveDown(1);

    // Landlord signature box
    doc.rect(60, doc.y, 200, 70).strokeColor('#CBD5E1').lineWidth(1).stroke();
    doc.fillColor('#666').fontSize(9).font('Helvetica')
       .text('Landlord Signature', 70, doc.y - 60);
    doc.text(`Name: ${lease.landlordId?.fullName}`, 70, doc.y - 40);
    doc.text('Date: _______________', 70, doc.y - 20);

    // Tenant signature box
    doc.rect(340, doc.y - 70, 200, 70).strokeColor('#CBD5E1').lineWidth(1).stroke();
    doc.fillColor('#666').fontSize(9).font('Helvetica')
       .text('Tenant Signature', 350, doc.y - 60);
    doc.text(`Name: ${lease.tenantId?.fullName}`, 350, doc.y - 40);
    doc.text('Date: _______________', 350, doc.y - 20);

    doc.moveDown(4);

    // Footer
    doc.moveTo(50, doc.y).lineTo(562, doc.y).strokeColor('#E2E8F0').lineWidth(1).stroke();
    doc.moveDown(0.5);
    doc.fillColor('#999').fontSize(8).font('Helvetica')
       .text('This document was generated by RentWise — India\'s Zero Brokerage Rental Platform.', { align: 'center' });
    doc.text('This is a computer-generated document. Print and sign for legal validity.', { align: 'center' });

    doc.end();

  } catch (err) {
    console.error('PDF Error:', err);
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
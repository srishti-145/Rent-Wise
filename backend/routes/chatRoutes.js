const express = require('express');
const router = express.Router();
const Chat = require('../models/Chat');
const { protect } = require('../middleware/authMiddleware');

// Get or create a chat between tenant and landlord for a listing
router.post('/start', protect, async (req, res) => {
  try {
    const { listingId, landlordId } = req.body;
    const tenantId = req.user._id;

    let chat = await Chat.findOne({ listingId, tenantId })
      .populate('landlordId', 'fullName')
      .populate('tenantId', 'fullName');

    if (!chat) {
      chat = await Chat.create({
        listingId,
        landlordId,
        tenantId,
        messages: []
      });
      chat = await Chat.findById(chat._id)
        .populate('landlordId', 'fullName')
        .populate('tenantId', 'fullName');
    }

    res.json(chat);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all chats for logged in user (landlord or tenant)
router.get('/my-chats', protect, async (req, res) => {
  try {
    const userId = req.user._id;
    const userType = req.user.userType;

    let chats;
    if (userType === 'LANDLORD') {
      chats = await Chat.find({ landlordId: userId })
        .populate('tenantId', 'fullName')
        .populate('listingId', 'monthlyRent')
        .sort({ lastMessageAt: -1 });
    } else {
      chats = await Chat.find({ tenantId: userId })
        .populate('landlordId', 'fullName')
        .populate('listingId', 'monthlyRent')
        .sort({ lastMessageAt: -1 });
    }

    res.json(chats);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get one chat by ID with all messages
router.get('/:chatId', protect, async (req, res) => {
  try {
    const chat = await Chat.findById(req.params.chatId)
      .populate('landlordId', 'fullName')
      .populate('tenantId', 'fullName')
      .populate('listingId', 'monthlyRent');

    if (!chat) return res.status(404).json({ message: 'Chat not found' });

    const userId = req.user._id.toString();
    if (chat.landlordId._id.toString() !== userId && chat.tenantId._id.toString() !== userId) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    res.json(chat);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  text: { type: String, required: true },
  senderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  senderName: { type: String, required: true },
  senderType: { type: String, enum: ['LANDLORD', 'TENANT'], required: true }
}, { timestamps: true });

const chatSchema = new mongoose.Schema({
  listingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Listing', required: true },
  landlordId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  messages: [messageSchema],
  lastMessage: { type: String, default: '' },
  lastMessageAt: { type: Date, default: Date.now }
}, { timestamps: true });

chatSchema.index({ listingId: 1, tenantId: 1 }, { unique: true });
chatSchema.index({ landlordId: 1 });
chatSchema.index({ tenantId: 1 });

const Chat = mongoose.model('Chat', chatSchema);
module.exports = Chat;
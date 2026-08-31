const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const dotenv = require('dotenv');
const { connectDB } = require('./models');
const authRoutes = require('./routes/authRoutes');
const propertyRoutes = require('./routes/propertyRoutes');
const leaseRoutes = require('./routes/leaseRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const predictRoutes = require('./routes/predictRoutes');
const chatRoutes = require('./routes/chatRoutes');
const pdfRoutes = require('./routes/pdfRoutes');

dotenv.config();
const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] }
});
app.use(express.json());
app.use(cors());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/properties', propertyRoutes);
app.use('/api/leases', leaseRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/predict-rent', predictRoutes);
app.use('/api/chats', chatRoutes);
app.use('/api/pdf', pdfRoutes);



app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'OK', timestamp: new Date().toISOString() });
});

const PORT = process.env.PORT || 5000;
const startServer = async () => {
  try {
    await connectDB();
   io.on('connection', (socket) => {
  console.log('🔌 User connected:', socket.id);

  socket.on('join_chat', (chatId) => {
    socket.join(chatId);
    console.log(`User joined chat: ${chatId}`);
  });

 socket.on('send_message', async (data) => {
  const { chatId, message } = data;
  try {
    const Chat = require('./models/Chat');

    // Clean message — sirf valid fields rakho
    const cleanMessage = {
      text: message.text,
      senderId: message.senderId,
      senderName: message.senderName,
      senderType: message.senderType
    };

    await Chat.findByIdAndUpdate(
      chatId,
      {
        $push: { messages: cleanMessage },
        lastMessage: cleanMessage.text,
        lastMessageAt: new Date()
      }
    );

    io.to(chatId).emit('receive_message', {
      ...cleanMessage,
      createdAt: new Date().toISOString()
    });
  } catch (err) {
    console.error('Socket error:', err.message);
  }
});

  socket.on('disconnect', () => {
    console.log('❌ User disconnected:', socket.id);
  });
});

server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
  } catch (err) {
    console.error(`❌ Error: ${err.message}`);
    process.exit(1);
  }
};

startServer();

const socketIO = require('socket.io');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const onlineUsers = new Map(); // userId -> socketId

const initializeSocket = (server) => {
  const io = socketIO(server, {
    cors: {
      origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
      methods: ['GET', 'POST']
    }
  });

  // Authentication middleware for socket
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      
      if (!token) {
        return next(new Error('Authentication error: No token provided'));
      }
      
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findByPk(decoded.userId);
      
      if (!user) {
        return next(new Error('Authentication error: User not found'));
      }
      
      socket.userId = user.id;
      socket.user = user;
      next();
    } catch (error) {
      next(new Error('Authentication error: Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.userId}`);
    
    // Store user's socket connection
    onlineUsers.set(socket.userId, socket.id);
    
    // Join user to their personal room
    socket.join(`user_${socket.userId}`);
    
    // Update user's online status
    User.update(
      { isOnline: true, lastSeen: new Date() },
      { where: { id: socket.userId } }
    );
    
    // Notify contacts about online status
    socket.broadcast.emit('user_online', { userId: socket.userId });
    
    // Handle joining chat room
    socket.on('join_chat', (chatId) => {
      socket.join(`chat_${chatId}`);
      console.log(`User ${socket.userId} joined chat ${chatId}`);
    });
    
    // Handle leaving chat room
    socket.on('leave_chat', (chatId) => {
      socket.leave(`chat_${chatId}`);
      console.log(`User ${socket.userId} left chat ${chatId}`);
    });
    
    // Handle typing indicator
    socket.on('typing', ({ chatId, isTyping }) => {
      socket.to(`chat_${chatId}`).emit('typing', {
        userId: socket.userId,
        isTyping
      });
    });
    
    // Handle call events
    socket.on('call_ice_candidate', ({ callId, candidate }) => {
      // Forward ICE candidate to other party
      socket.broadcast.emit('call_ice_candidate', { callId, candidate });
    });
    
    // Handle disconnect
    socket.on('disconnect', async () => {
      console.log(`User disconnected: ${socket.userId}`);
      
      onlineUsers.delete(socket.userId);
      
      // Update user's online status
      await User.update(
        { isOnline: false, lastSeen: new Date() },
        { where: { id: socket.userId } }
      );
      
      // Notify contacts about offline status
      socket.broadcast.emit('user_offline', { userId: socket.userId });
    });
  });

  return io;
};

module.exports = { initializeSocket, onlineUsers };
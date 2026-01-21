const socketIO = require('socket.io');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { onlineUsers } = require('../services/socket.service');

// WebRTC configuration
const iceServers = [
  {
    urls: [
      'stun:stun1.l.google.com:19302',
      'stun:stun2.l.google.com:19302',
      'stun:stun3.l.google.com:19302',
      'stun:stun4.l.google.com:19302'
    ]
  },
  // For production, add your own TURN servers
  // {
  //   urls: 'turn:your-turn-server.com:3478',
  //   username: 'username',
  //   credential: 'password'
  // }
];

const initializeSocket = (server) => {
  const io = socketIO(server, {
    cors: {
      origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
      methods: ['GET', 'POST'],
      credentials: true
    },
    transports: ['websocket', 'polling'],
    pingTimeout: 60000,
    pingInterval: 25000
  });

  // Socket authentication middleware
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token || 
                   socket.handshake.headers.authorization?.replace('Bearer ', '');
      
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
      socket.nyscStateCode = user.nyscStateCode;
      next();
    } catch (error) {
      console.error('Socket authentication error:', error.message);
      next(new Error('Authentication error: Invalid token'));
    }
  });

  // Connection handler
  io.on('connection', (socket) => {
    console.log(`🔌 Socket connected: ${socket.userId} (${socket.nyscStateCode})`);
    
    // Add user to online users map
    onlineUsers.set(socket.userId, socket.id);
    
    // Join user to their personal room
    socket.join(`user_${socket.userId}`);
    
    // Update user online status
    User.update(
      { isOnline: true, lastSeen: new Date() },
      { where: { id: socket.userId } }
    );
    
    // Notify user's contacts about online status
    socket.broadcast.emit('user_status', {
      userId: socket.userId,
      status: 'online',
      timestamp: new Date().toISOString()
    });
    
    // ========== CHAT EVENTS ==========
    
    // Join chat room
    socket.on('join_chat', (chatId) => {
      socket.join(`chat_${chatId}`);
      console.log(`💬 User ${socket.userId} joined chat ${chatId}`);
      
      // Notify others in the chat
      socket.to(`chat_${chatId}`).emit('user_joined_chat', {
        userId: socket.userId,
        chatId,
        timestamp: new Date().toISOString()
      });
    });
    
    // Leave chat room
    socket.on('leave_chat', (chatId) => {
      socket.leave(`chat_${chatId}`);
      console.log(`💬 User ${socket.userId} left chat ${chatId}`);
    });
    
    // Typing indicator
    socket.on('typing', ({ chatId, isTyping }) => {
      socket.to(`chat_${chatId}`).emit('typing', {
        userId: socket.userId,
        chatId,
        isTyping,
        timestamp: new Date().toISOString()
      });
    });
    
    // Message read receipt
    socket.on('message_read', ({ messageId, chatId }) => {
      socket.to(`chat_${chatId}`).emit('message_read', {
        messageId,
        readerId: socket.userId,
        chatId,
        timestamp: new Date().toISOString()
      });
    });
    
    // ========== CALL EVENTS ==========
    
    // Initiate call
    socket.on('initiate_call', ({ receiverId, callType, offer }) => {
      console.log(`📞 User ${socket.userId} calling ${receiverId}`);
      
      // Notify receiver
      socket.to(`user_${receiverId}`).emit('incoming_call', {
        callId: Date.now().toString(),
        callerId: socket.userId,
        callerName: socket.user.displayName,
        callerAvatar: socket.user.avatarUrl,
        callerStateCode: socket.user.nyscStateCode,
        callType,
        offer,
        timestamp: new Date().toISOString()
      });
    });
    
    // Answer call
    socket.on('answer_call', ({ callId, callerId, answer }) => {
      console.log(`📞 User ${socket.userId} answering call ${callId}`);
      
      // Send answer to caller
      socket.to(`user_${callerId}`).emit('call_answered', {
        callId,
        answererId: socket.userId,
        answer,
        timestamp: new Date().toISOString()
      });
    });
    
    // End call
    socket.on('end_call', ({ callId, receiverId, reason }) => {
      console.log(`📞 User ${socket.userId} ending call ${callId}`);
      
      // Notify receiver
      socket.to(`user_${receiverId}`).emit('call_ended', {
        callId,
        endedBy: socket.userId,
        reason: reason || 'ended',
        timestamp: new Date().toISOString()
      });
    });
    
    // Reject call
    socket.on('reject_call', ({ callId, callerId, reason }) => {
      console.log(`📞 User ${socket.userId} rejecting call ${callId}`);
      
      // Notify caller
      socket.to(`user_${callerId}`).emit('call_rejected', {
        callId,
        rejectedBy: socket.userId,
        reason: reason || 'rejected',
        timestamp: new Date().toISOString()
      });
    });
    
    // ICE candidate exchange
    socket.on('ice_candidate', ({ callId, candidate, targetUserId }) => {
      socket.to(`user_${targetUserId}`).emit('ice_candidate', {
        callId,
        candidate,
        senderId: socket.userId,
        timestamp: new Date().toISOString()
      });
    });
    
    // Get ICE servers (for WebRTC)
    socket.on('get_ice_servers', (callback) => {
      if (typeof callback === 'function') {
        callback(iceServers);
      }
    });
    
    // ========== PRESENCE EVENTS ==========
    
    // Update user presence
    socket.on('update_presence', (status) => {
      User.update(
        { isOnline: status === 'online', lastSeen: new Date() },
        { where: { id: socket.userId } }
      );
      
      socket.broadcast.emit('user_presence', {
        userId: socket.userId,
        status,
        timestamp: new Date().toISOString()
      });
    });
    
    // Get online users
    socket.on('get_online_users', (callback) => {
      if (typeof callback === 'function') {
        const onlineUserIds = Array.from(onlineUsers.keys());
        callback(onlineUserIds);
      }
    });
    
    // ========== DISCONNECT HANDLER ==========
    
    socket.on('disconnect', async (reason) => {
      console.log(`🔌 Socket disconnected: ${socket.userId} - Reason: ${reason}`);
      
      // Remove from online users
      onlineUsers.delete(socket.userId);
      
      // Update user online status
      await User.update(
        { isOnline: false, lastSeen: new Date() },
        { where: { id: socket.userId } }
      );
      
      // Notify user's contacts about offline status
      socket.broadcast.emit('user_status', {
        userId: socket.userId,
        status: 'offline',
        timestamp: new Date().toISOString()
      });
    });
    
    // ========== ERROR HANDLER ==========
    
    socket.on('error', (error) => {
      console.error(`Socket error for user ${socket.userId}:`, error);
    });
    
    // Send connection confirmation
    socket.emit('connected', {
      userId: socket.userId,
      message: 'Socket connection established',
      timestamp: new Date().toISOString(),
      iceServers
    });
  });

  return io;
};

module.exports = {
  initializeSocket,
  onlineUsers,
  iceServers
};
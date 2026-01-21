const { Op } = require('sequelize');
const Chat = require('../models/Chat');
const User = require('../models/User');
const Message = require('../models/Message');

// Get all chats for current user
exports.getChats = async (req, res) => {
  try {
    const user = await User.findByPk(req.userId, {
      include: [{
        model: Chat,
        as: 'chats',
        through: { attributes: [] },
        include: [
          {
            model: User,
            as: 'participants',
            attributes: ['id', 'nyscStateCode', 'displayName', 'avatarUrl', 'isOnline', 'lastSeen'],
            through: { attributes: [] },
            where: { id: { [Op.ne]: req.userId } }
          },
          {
            model: Message,
            as: 'lastMessage',
            include: [{
              model: User,
              as: 'sender',
              attributes: ['id', 'displayName']
            }]
          }
        ]
      }]
    });
    
    // Format response
    const chats = user.chats.map(chat => {
      const otherParticipant = chat.participants[0]; // For 1:1 chats
      
      return {
        id: chat.id,
        isGroup: chat.isGroup,
        name: chat.isGroup ? chat.groupName : otherParticipant.displayName,
        avatar: chat.isGroup ? chat.groupAvatar : otherParticipant.avatarUrl,
        participants: chat.participants,
        lastMessage: chat.lastMessage,
        unreadCount: 0, // You can calculate this from messages
        isOnline: chat.isGroup ? false : otherParticipant.isOnline,
        createdAt: chat.createdAt,
        updatedAt: chat.updatedAt
      };
    });
    
    res.json({
      success: true,
      chats
    });
    
  } catch (error) {
    console.error('Get chats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Start new chat
exports.startChat = async (req, res) => {
  try {
    const { participantId } = req.body;
    
    // Check if chat already exists
    const existingChat = await Chat.findOne({
      include: [{
        model: User,
        as: 'participants',
        where: { id: { [Op.in]: [req.userId, participantId] } }
      }]
    });
    
    if (existingChat) {
      return res.json({
        success: true,
        message: 'Chat already exists',
        chat: existingChat
      });
    }
    
    // Create new chat
    const chat = await Chat.create({
      isGroup: false
    });
    
    // Add participants
    const user = await User.findByPk(req.userId);
    const participant = await User.findByPk(participantId);
    
    await chat.addParticipant(user);
    await chat.addParticipant(participant);
    
    res.status(201).json({
      success: true,
      message: 'Chat created successfully',
      chat
    });
    
  } catch (error) {
    console.error('Start chat error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Get chat messages
exports.getMessages = async (req, res) => {
  try {
    const { chatId } = req.params;
    const { page = 1, limit = 50 } = req.query;
    
    const offset = (page - 1) * limit;
    
    const messages = await Message.findAndCountAll({
      where: { chatId },
      include: [{
        model: User,
        as: 'sender',
        attributes: ['id', 'displayName', 'avatarUrl']
      }],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });
    
    // Mark messages as read
    await Message.update(
      { isRead: true, readAt: new Date() },
      { 
        where: { 
          chatId, 
          senderId: { [Op.ne]: req.userId },
          isRead: false 
        }
      }
    );
    
    res.json({
      success: true,
      messages: messages.rows.reverse(), // Return in chronological order
      total: messages.count,
      page: parseInt(page),
      totalPages: Math.ceil(messages.count / limit)
    });
    
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Send message
exports.sendMessage = async (req, res) => {
  try {
    const { chatId } = req.params;
    const { content, messageType = 'text' } = req.body;
    const mediaUrl = req.file ? req.file.path : null;
    
    // Create message
    const message = await Message.create({
      chatId,
      senderId: req.userId,
      content,
      messageType,
      mediaUrl,
      fileName: req.file ? req.file.originalname : null,
      fileSize: req.file ? req.file.size : null
    });
    
    // Update chat's last message
    await Chat.update(
      { lastMessageId: message.id },
      { where: { id: chatId } }
    );
    
    // Populate sender info
    const populatedMessage = await Message.findByPk(message.id, {
      include: [{
        model: User,
        as: 'sender',
        attributes: ['id', 'displayName', 'avatarUrl']
      }]
    });
    
    // Emit socket event for real-time update
    if (req.io) {
      req.io.to(`chat_${chatId}`).emit('new_message', populatedMessage);
    }
    
    res.status(201).json({
      success: true,
      message: 'Message sent successfully',
      data: populatedMessage
    });
    
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};
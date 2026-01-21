const { Op } = require('sequelize');
const Message = require('../models/Message');
const Chat = require('../models/Chat');
const User = require('../models/User');

// Delete message
exports.deleteMessage = async (req, res) => {
  try {
    const { messageId } = req.params;
    
    const message = await Message.findByPk(messageId);
    
    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found'
      });
    }
    
    // Check if user is the sender
    if (message.senderId !== req.userId) {
      return res.status(403).json({
        success: false,
        message: 'You can only delete your own messages'
      });
    }
    
    // Soft delete (update content)
    message.content = 'This message was deleted';
    message.messageType = 'text';
    message.mediaUrl = null;
    message.fileName = null;
    message.fileSize = null;
    await message.save();
    
    // Emit socket event
    if (req.io) {
      req.io.to(`chat_${message.chatId}`).emit('message_deleted', {
        messageId: message.id,
        chatId: message.chatId
      });
    }
    
    res.json({
      success: true,
      message: 'Message deleted successfully'
    });
    
  } catch (error) {
    console.error('Delete message error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Mark messages as read
exports.markAsRead = async (req, res) => {
  try {
    const { messageIds } = req.body;
    
    await Message.update(
      { isRead: true, readAt: new Date() },
      { 
        where: { 
          id: { [Op.in]: messageIds },
          senderId: { [Op.ne]: req.userId }
        }
      }
    );
    
    res.json({
      success: true,
      message: 'Messages marked as read'
    });
    
  } catch (error) {
    console.error('Mark as read error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Get unread message count
exports.getUnreadCount = async (req, res) => {
  try {
    const { chatId } = req.params;
    
    const count = await Message.count({
      where: {
        chatId,
        senderId: { [Op.ne]: req.userId },
        isRead: false
      }
    });
    
    res.json({
      success: true,
      count
    });
    
  } catch (error) {
    console.error('Get unread count error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Forward message
exports.forwardMessage = async (req, res) => {
  try {
    const { messageId, chatIds } = req.body;
    
    const originalMessage = await Message.findByPk(messageId, {
      include: [{ model: User, as: 'sender', attributes: ['displayName'] }]
    });
    
    if (!originalMessage) {
      return res.status(404).json({
        success: false,
        message: 'Message not found'
      });
    }
    
    // Forward to each chat
    const forwardedMessages = [];
    
    for (const chatId of chatIds) {
      const message = await Message.create({
        chatId,
        senderId: req.userId,
        content: originalMessage.content,
        messageType: originalMessage.messageType,
        mediaUrl: originalMessage.mediaUrl,
        fileName: originalMessage.fileName,
        fileSize: originalMessage.fileSize
      });
      
      // Update chat's last message
      await Chat.update(
        { lastMessageId: message.id },
        { where: { id: chatId } }
      );
      
      forwardedMessages.push(message);
      
      // Emit socket event
      if (req.io) {
        req.io.to(`chat_${chatId}`).emit('new_message', message);
      }
    }
    
    res.json({
      success: true,
      message: 'Message forwarded successfully',
      messages: forwardedMessages
    });
    
  } catch (error) {
    console.error('Forward message error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};
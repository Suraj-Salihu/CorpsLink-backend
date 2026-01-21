const User = require('../models/User');
const { onlineUsers } = require('./socket.service');

class NotificationService {
  // Send push notification (placeholder for Firebase Cloud Messaging)
  async sendPushNotification(userId, title, body, data = {}) {
    // In production, integrate with FCM (Firebase Cloud Messaging)
    console.log(`Push notification to ${userId}: ${title} - ${body}`);
    
    // Check if user is online via socket
    if (onlineUsers.has(userId)) {
      // User is online, send via socket instead
      return { sentVia: 'socket', userId, title, body };
    }
    
    // Store notification for when user comes online
    return { sentVia: 'stored', userId, title, body };
  }
  
  // Send in-app notification via socket
  sendInAppNotification(userId, type, data) {
    const socketId = onlineUsers.get(userId);
    
    if (socketId && global.io) {
      global.io.to(socketId).emit('notification', {
        type,
        data,
        timestamp: new Date().toISOString()
      });
      return true;
    }
    
    return false;
  }
  
  // Notify about new message
  async notifyNewMessage(message, sender) {
    const { chatId, senderId, content } = message;
    
    // Get chat participants
    const chat = await Chat.findByPk(chatId, {
      include: [{
        model: User,
        as: 'participants',
        attributes: ['id']
      }]
    });
    
    if (!chat) return;
    
    // Send notifications to all participants except sender
    for (const participant of chat.participants) {
      if (participant.id !== senderId) {
        this.sendInAppNotification(participant.id, 'new_message', {
          chatId,
          messageId: message.id,
          sender: {
            id: sender.id,
            name: sender.displayName,
            avatar: sender.avatarUrl
          },
          content: content.substring(0, 100),
          timestamp: new Date().toISOString()
        });
        
        // Send push notification if user is offline
        if (!onlineUsers.has(participant.id)) {
          await this.sendPushNotification(
            participant.id,
            sender.displayName,
            content.substring(0, 50) + '...',
            { chatId, messageId: message.id }
          );
        }
      }
    }
  }
  
  // Notify about incoming call
  async notifyIncomingCall(call, caller) {
    const { receiverId, callType } = call;
    
    this.sendInAppNotification(receiverId, 'incoming_call', {
      callId: call.id,
      caller: {
        id: caller.id,
        name: caller.displayName,
        avatar: caller.avatarUrl,
        nyscStateCode: caller.nyscStateCode
      },
      callType,
      timestamp: new Date().toISOString()
    });
    
    // Send push notification
    await this.sendPushNotification(
      receiverId,
      `Incoming ${callType} call`,
      `${caller.displayName} is calling you`,
      { callId: call.id, callType }
    );
  }
  
  // Notify about message read
  async notifyMessageRead(messageId, readerId, chatId) {
    const reader = await User.findByPk(readerId);
    if (!reader) return;
    
    // Notify all participants in the chat
    const chat = await Chat.findByPk(chatId, {
      include: [{
        model: User,
        as: 'participants',
        attributes: ['id']
      }]
    });
    
    if (!chat) return;
    
    for (const participant of chat.participants) {
      if (participant.id !== readerId && onlineUsers.has(participant.id)) {
        this.sendInAppNotification(participant.id, 'message_read', {
          messageId,
          readerId,
          readerName: reader.displayName,
          chatId,
          timestamp: new Date().toISOString()
        });
      }
    }
  }
  
  // Store notification for offline users
  async storeNotification(userId, type, data) {
    // In production, store in database
    console.log(`Stored notification for ${userId}: ${type}`);
    return { stored: true, userId, type, data };
  }
  
  // Get stored notifications for user
  async getStoredNotifications(userId) {
    // In production, retrieve from database
    return [];
  }
  
  // Clear stored notifications
  async clearStoredNotifications(userId) {
    // In production, delete from database
    return { cleared: true, userId };
  }
}

module.exports = new NotificationService();
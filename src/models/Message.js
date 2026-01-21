'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Message extends Model {
    static associate(models) {
      // Associations removed - defined in index.js
    }
  }

  Message.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    chatId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    senderId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    content: {
      type: DataTypes.TEXT,
    },
    messageType: {
      type: DataTypes.ENUM('text', 'image', 'video', 'voice', 'document'),
      defaultValue: 'text',
    },
    mediaUrl: {
      type: DataTypes.STRING(500),
    },
    fileSize: {
      type: DataTypes.INTEGER,
    },
    fileName: {
      type: DataTypes.STRING(255),
    },
    isRead: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    readAt: {
      type: DataTypes.DATE,
    },
  }, {
    sequelize,
    modelName: 'Message',
    tableName: 'messages',
  });

  return Message;
};
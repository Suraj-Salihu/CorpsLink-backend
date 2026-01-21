'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Chat extends Model {
    static associate(models) {
      // Associations removed - defined in index.js
    }
  }

  Chat.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    isGroup: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    groupName: {
      type: DataTypes.STRING(100),
    },
    groupAvatar: {
      type: DataTypes.STRING(500),
    },
    lastMessageId: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
  }, {
    sequelize,
    modelName: 'Chat',
    tableName: 'chats',
  });

  return Chat;
};
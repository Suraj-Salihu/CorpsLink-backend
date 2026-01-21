'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Media extends Model {
    static associate(models) {
      Media.belongsTo(models.User, { foreignKey: 'userId', as: 'user' });
      Media.belongsTo(models.Chat, { foreignKey: 'chatId', as: 'chat' });
    }
  }

  Media.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    chatId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'chats',
        key: 'id'
      }
    },
    fileUrl: {
      type: DataTypes.STRING(500),
      allowNull: false
    },
    fileType: {
      type: DataTypes.ENUM('image', 'video', 'voice', 'document'),
      allowNull: false
    },
    fileName: {
      type: DataTypes.STRING(255)
    },
    fileSize: {
      type: DataTypes.INTEGER
    },
    uploadedAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    }
  }, {
    sequelize,
    modelName: 'Media',
    tableName: 'media',
    timestamps: true,
    createdAt: 'uploadedAt',
    updatedAt: false
  });

  return Media;
};

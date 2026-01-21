'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Call extends Model {
    static associate(models) {
      Call.belongsTo(models.User, { foreignKey: 'callerId', as: 'caller' });
      Call.belongsTo(models.User, { foreignKey: 'receiverId', as: 'receiver' });
    }
  }

  Call.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    callerId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    receiverId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    status: {
      type: DataTypes.ENUM('initiated', 'ringing', 'answered', 'missed', 'ended', 'rejected'),
      defaultValue: 'initiated'
    },
    duration: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    callType: {
      type: DataTypes.ENUM('voice', 'video'),
      defaultValue: 'voice'
    },
    startedAt: {
      type: DataTypes.DATE
    },
    endedAt: {
      type: DataTypes.DATE
    },
    sdpOffer: {
      type: DataTypes.TEXT
    },
    sdpAnswer: {
      type: DataTypes.TEXT
    },
    iceCandidates: {
      type: DataTypes.JSON
    }
  }, {
    sequelize,
    modelName: 'Call',
    tableName: 'calls',
    timestamps: true
  });

  return Call;
};

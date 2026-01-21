'use strict';
const { Model } = require('sequelize');
const bcrypt = require('bcryptjs');

module.exports = (sequelize, DataTypes) => {
  class User extends Model {
    static associate(models) {
      // Associations will be set up in index.js
    }
    
    // Instance method to check password
    async comparePassword(password) {
      return await bcrypt.compare(password, this.passwordHash);
    }
    
    // Instance method to get safe user data (without password)
    getSafeUser() {
      const user = this.toJSON();
      delete user.passwordHash;
      return user;
    }
  }

  User.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    nyscStateCode: {
      type: DataTypes.STRING(20),
      field: 'nysc_state_code',
      allowNull: false,
      unique: true,
      validate: {
        notEmpty: true,
        is: /^[A-Z]{2}\/\d{2}[A-Z]\/\d{4}$/
      }
    },
    passwordHash: {
      type: DataTypes.STRING(255),
      field: 'password_hash',
      allowNull: false,
      validate: {
        notEmpty: true
      }
    },
    displayName: {
      type: DataTypes.STRING(100),
      field: 'display_name',
      allowNull: false,
      defaultValue: 'Corps Member',
      validate: {
        notEmpty: true
      }
    },
    avatarUrl: {
      type: DataTypes.STRING(500),
      field: 'avatar_url',
      defaultValue: ''
    },
    batch: {
      type: DataTypes.ENUM('A', 'B', 'C'),
      allowNull: false,
      validate: {
        isIn: [['A', 'B', 'C']]
      }
    },
    isOnline: {
      type: DataTypes.BOOLEAN,
      field: 'is_online',
      defaultValue: false
    },
    lastSeen: {
      type: DataTypes.DATE,
      field: 'last_seen',
      defaultValue: DataTypes.NOW
    }
  }, {
    sequelize,
    modelName: 'User',
    tableName: 'users',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    hooks: {
      beforeCreate: async (user) => {
        if (!user.avatarUrl) {
          user.avatarUrl = `https://ui-avatars.com/api/?name=${user.nyscStateCode.substring(0, 2)}&background=0B6623&color=fff`;
        }
        if (!user.displayName || user.displayName === 'Corps Member') {
          user.displayName = `${user.nyscStateCode.split('/')[0]} Corps Member`;
        }
      }
    }
  });

  return User;
};
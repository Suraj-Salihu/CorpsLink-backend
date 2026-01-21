const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../models');
const User = db.User;

// Register new user
exports.register = async (req, res) => {
  try {
    const { nyscStateCode, password, batch } = req.body;
    
    // Validate state code format
    const stateCodeRegex = /^[A-Z]{2}\/\d{2}[A-Z]\/\d{4}$/;
    if (!stateCodeRegex.test(nyscStateCode)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid NYSC State Code format. Use: AA/00A/0000'
      });
    }
    
    // Check if user already exists
    const existingUser = await User.findOne({ where: { nyscStateCode } });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'State code already registered'
      });
    }
    
    // Hash password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);
    
    // Create user
    const user = await User.create({
      nyscStateCode,
      passwordHash,
      batch: batch || 'A'
    });
    
    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, nyscStateCode: user.nyscStateCode },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );
    
    res.status(201).json({
      success: true,
      message: 'Registration successful',
      token,
      user: user.getSafeUser()
    });
    
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during registration'
    });
  }
};

// Login user
exports.login = async (req, res) => {
  try {
    const { nyscStateCode, password } = req.body;
    
    // Find user
    const user = await User.findOne({ where: { nyscStateCode } });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }
    
    // Check password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }
    
    // Update last seen and online status
    user.lastSeen = new Date();
    user.isOnline = true;
    await user.save();
    
    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, nyscStateCode: user.nyscStateCode },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );
    
    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: user.getSafeUser()
    });
    
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during login'
    });
  }
};

// Logout user
exports.logout = async (req, res) => {
  try {
    const user = await User.findByPk(req.userId);
    if (user) {
      user.isOnline = false;
      user.lastSeen = new Date();
      await user.save();
    }
    
    res.json({
      success: true,
      message: 'Logged out successfully'
    });
    
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during logout'
    });
  }
};

// Get current user profile
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findByPk(req.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    res.json({
      success: true,
      user: user.getSafeUser()
    });
    
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Update profile
exports.updateProfile = async (req, res) => {
  try {
    const { displayName, batch } = req.body;
    const avatarUrl = req.file ? req.file.path : undefined;
    
    const user = await User.findByPk(req.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // Update fields
    if (displayName) user.displayName = displayName;
    if (batch) user.batch = batch;
    if (avatarUrl) user.avatarUrl = avatarUrl;
    
    await user.save();
    
    res.json({
      success: true,
      message: 'Profile updated successfully',
      user: user.getSafeUser()
    });
    
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

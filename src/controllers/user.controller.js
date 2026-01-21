const { Op } = require('sequelize');
const User = require('../models/User');
const Contact = require('../models/Contact');

// Search users by NYSC state code or name
exports.searchUsers = async (req, res) => {
  try {
    const { query } = req.query;
    
    if (!query || query.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Search query must be at least 2 characters'
      });
    }
    
    const users = await User.findAll({
      where: {
        [Op.or]: [
          { nyscStateCode: { [Op.iLike]: `%${query}%` } },
          { displayName: { [Op.iLike]: `%${query}%` } }
        ],
        id: { [Op.ne]: req.userId } // Exclude current user
      },
      attributes: ['id', 'nyscStateCode', 'displayName', 'avatarUrl', 'batch', 'isOnline', 'lastSeen'],
      limit: 20
    });
    
    res.json({
      success: true,
      users
    });
    
  } catch (error) {
    console.error('Search users error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Get user by NYSC state code
exports.getUserByStateCode = async (req, res) => {
  try {
    const { stateCode } = req.params;
    
    const user = await User.findOne({
      where: { nyscStateCode: stateCode },
      attributes: ['id', 'nyscStateCode', 'displayName', 'avatarUrl', 'batch', 'isOnline', 'lastSeen']
    });
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    res.json({
      success: true,
      user
    });
    
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Add contact
exports.addContact = async (req, res) => {
  try {
    const { contactId } = req.body;
    
    // Check if contact exists
    const contact = await User.findByPk(contactId);
    if (!contact) {
      return res.status(404).json({
        success: false,
        message: 'Contact not found'
      });
    }
    
    // Check if already added
    const existingContact = await Contact.findOne({
      where: { userId: req.userId, contactId }
    });
    
    if (existingContact) {
      return res.status(400).json({
        success: false,
        message: 'Contact already added'
      });
    }
    
    // Add contact
    await Contact.create({
      userId: req.userId,
      contactId
    });
    
    res.status(201).json({
      success: true,
      message: 'Contact added successfully'
    });
    
  } catch (error) {
    console.error('Add contact error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Get contacts
exports.getContacts = async (req, res) => {
  try {
    const contacts = await Contact.findAll({
      where: { userId: req.userId },
      include: [{
        model: User,
        as: 'contact',
        attributes: ['id', 'nyscStateCode', 'displayName', 'avatarUrl', 'batch', 'isOnline', 'lastSeen']
      }]
    });
    
    const formattedContacts = contacts.map(c => ({
      id: c.id,
      userId: c.contact.id,
      name: c.contact.displayName,
      nyscStateCode: c.contact.nyscStateCode,
      avatar: c.contact.avatarUrl,
      batch: c.contact.batch,
      isOnline: c.contact.isOnline,
      lastSeen: c.contact.lastSeen,
      isBlocked: c.isBlocked,
      createdAt: c.createdAt
    }));
    
    res.json({
      success: true,
      contacts: formattedContacts
    });
    
  } catch (error) {
    console.error('Get contacts error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Remove contact
exports.removeContact = async (req, res) => {
  try {
    const { contactId } = req.params;
    
    await Contact.destroy({
      where: { userId: req.userId, contactId }
    });
    
    res.json({
      success: true,
      message: 'Contact removed successfully'
    });
    
  } catch (error) {
    console.error('Remove contact error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Block/Unblock contact
exports.toggleBlockContact = async (req, res) => {
  try {
    const { contactId } = req.params;
    const { isBlocked } = req.body;
    
    const contact = await Contact.findOne({
      where: { userId: req.userId, contactId }
    });
    
    if (!contact) {
      return res.status(404).json({
        success: false,
        message: 'Contact not found'
      });
    }
    
    contact.isBlocked = isBlocked;
    await contact.save();
    
    res.json({
      success: true,
      message: `Contact ${isBlocked ? 'blocked' : 'unblocked'} successfully`
    });
    
  } catch (error) {
    console.error('Toggle block error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};
const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const authMiddleware = require('../middleware/auth.middleware');

// Search users
router.get('/search', authMiddleware, userController.searchUsers);

// Get user by state code
router.get('/state-code/:stateCode', authMiddleware, userController.getUserByStateCode);

// Contact management
router.get('/contacts', authMiddleware, userController.getContacts);
router.post('/contacts', authMiddleware, userController.addContact);
router.delete('/contacts/:contactId', authMiddleware, userController.removeContact);
router.patch('/contacts/:contactId/block', authMiddleware, userController.toggleBlockContact);

module.exports = router;
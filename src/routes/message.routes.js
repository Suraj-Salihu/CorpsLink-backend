const express = require('express');
const router = express.Router();
const messageController = require('../controllers/message.controller');
const authMiddleware = require('../middleware/auth.middleware');

// Message management
router.delete('/:messageId', authMiddleware, messageController.deleteMessage);
router.post('/mark-read', authMiddleware, messageController.markAsRead);
router.get('/unread/:chatId', authMiddleware, messageController.getUnreadCount);
router.post('/forward', authMiddleware, messageController.forwardMessage);

module.exports = router;
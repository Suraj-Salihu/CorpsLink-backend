const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chat.controller');
const authMiddleware = require('../middleware/auth.middleware');
const { uploadMedia } = require('../middleware/upload.middleware');

// Protected routes
router.get('/', authMiddleware, chatController.getChats);
router.post('/start', authMiddleware, chatController.startChat);
router.get('/:chatId/messages', authMiddleware, chatController.getMessages);
router.post('/:chatId/messages', authMiddleware, uploadMedia, chatController.sendMessage);

module.exports = router;
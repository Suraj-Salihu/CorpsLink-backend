const express = require('express');
const router = express.Router();
const mediaController = require('../controllers/media.controller');
const authMiddleware = require('../middleware/auth.middleware');
const { uploadMedia } = require('../middleware/upload.middleware');

// Media management
router.get('/chat/:chatId', authMiddleware, mediaController.getChatMedia);
router.get('/user', authMiddleware, mediaController.getUserMedia);
router.post('/upload', authMiddleware, uploadMedia, mediaController.uploadMedia);
router.delete('/:mediaId', authMiddleware, mediaController.deleteMedia);

module.exports = router;
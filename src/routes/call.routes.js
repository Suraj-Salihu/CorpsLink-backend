const express = require('express');
const router = express.Router();
const callController = require('../controllers/call.controller');
const authMiddleware = require('../middleware/auth.middleware');

// Protected routes
router.post('/initiate', authMiddleware, callController.initiateCall);
router.post('/answer', authMiddleware, callController.answerCall);
router.post('/end', authMiddleware, callController.endCall);
router.get('/history', authMiddleware, callController.getCallHistory);

module.exports = router;
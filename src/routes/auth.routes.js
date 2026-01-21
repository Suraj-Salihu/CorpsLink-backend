const express = require('express');
const router = express.Router();

const authController = require('../controllers/auth.controller');
const authMiddleware = require('../middleware/auth.middleware');
const { uploadAvatar } = require('../middleware/upload.middleware');

/**
 * GET /api/auth
 * List available auth endpoints (for debugging / discovery)
 */
router.get('/', (req, res) => {
  res.json({
    message: 'Auth endpoints',
    endpoints: {
      register: 'POST /api/auth/register',
      login: 'POST /api/auth/login',
      profile: 'GET /api/auth/profile',
      updateProfile: 'PUT /api/auth/profile',
      logout: 'POST /api/auth/logout'
    }
  });
});

/**
 * PUBLIC ROUTES
 */
router.post('/register', authController.register);
router.post('/login', authController.login);

/**
 * PROTECTED ROUTES
 */
router.get('/profile', authMiddleware, authController.getProfile);

router.put(
  '/profile',
  authMiddleware,
  uploadAvatar,
  authController.updateProfile
);

router.post('/logout', authMiddleware, authController.logout);

module.exports = router;

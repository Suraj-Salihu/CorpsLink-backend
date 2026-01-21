const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
require('dotenv').config();

// Initialize app first
const app = express();

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    service: 'CorpsLink Backend'
  });
});

// Basic routes
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to CorpsLink Backend API' });
});

app.get('/api', (req, res) => {
  res.json({ message: 'API root' });
});

// Models are already loaded by server.js
// Just get reference to db for routes
const db = require('./models');

// Import routes (AFTER models are loaded)
const authRoutes = require('./routes/auth.routes');
const chatRoutes = require('./routes/chat.routes');
const callRoutes = require('./routes/call.routes');
const messageRoutes = require('./routes/message.routes');
const userRoutes = require('./routes/user.routes');
const mediaRoutes = require('./routes/media.routes');

// Import middleware
const authMiddleware = require('./middleware/auth.middleware');

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/chats', authMiddleware, chatRoutes);
app.use('/api/calls', authMiddleware, callRoutes);
app.use('/api/messages', authMiddleware, messageRoutes);
app.use('/api/users', authMiddleware, userRoutes);
app.use('/api/media', authMiddleware, mediaRoutes);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'API endpoint not found'
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);

  if (err.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      errors: err.errors
    });
  }

  if (err.name === 'UnauthorizedError') {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized access'
    });
  }

  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

module.exports = app;

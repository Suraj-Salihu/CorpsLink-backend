const http = require('http');
require('dotenv').config();

const app = require('./app');
const db = require('./models');
const { initializeSocket } = require('./services/socket.service');

const PORT = process.env.PORT || 5000;

/**
 * ==========================
 * Create HTTP Server
 * ==========================
 */
const server = http.createServer(app);

/**
 * ==========================
 * Initialize Socket.IO
 * ==========================
 */
const io = initializeSocket(server);

// Make io accessible in routes/controllers
app.set('io', io);

/**
 * ==========================
 * Start Server AFTER DB Ready
 * ==========================
 */
(async () => {
  try {
    await db.sequelize.authenticate();
    console.log('‚úÖ Database connected');

    // REMOVED: await db.sequelize.sync({ alter: true });
    console.log('Ì≥¶ Using existing database tables (sync disabled)');

    server.listen(PORT, () => {
      console.log(`Ì∫Ä Server running on port ${PORT}`);
      console.log(`Ì≥° Socket.IO initialized`);
      console.log(`Ìºç Environment: ${process.env.NODE_ENV}`);
    });

  } catch (error) {
    console.error('‚ùå Failed to start server:', error);
    process.exit(1);
  }
})();

/**
 * ==========================
 * Graceful Shutdown
 * ==========================
 */
process.on('SIGTERM', () => {
  console.log('SIGTERM received. Shutting down gracefully...');
  server.close(() => {
    console.log('Server closed.');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT received. Shutting down gracefully...');
  server.close(() => {
    console.log('Server closed.');
    process.exit(0);
  });
});

/**
 * ==========================
 * Safety: Unhandled Errors
 * ==========================
 */
process.on('unhandledRejection', (reason, promise) => {
  console.error('‚ùå Unhandled Rejection:', reason);
});

process.on('uncaughtException', err => {
  console.error('‚ùå Uncaught Exception:', err);
  process.exit(1);
});

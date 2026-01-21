const { sequelize } = require('./database');
const { setupAssociations } = require('../models/index');
require('dotenv').config();

const migrateDatabase = async () => {
  try {
    console.log('🔄 Starting database migration...');
    
    // Setup model associations
    setupAssociations();
    
    // Sync all models with database
    await sequelize.sync({ alter: true });
    
    console.log('✅ Database migration completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('❌ Database migration failed:', error);
    process.exit(1);
  }
};

// Run migration
migrateDatabase();
const { sequelize } = require('./database');
const { QueryTypes } = require('sequelize');
require('dotenv').config();

const resetDatabase = async () => {
  try {
    console.log('⚠️  Resetting database...');
    
    // Drop all tables
    const tables = await sequelize.query(
      "SELECT tablename FROM pg_tables WHERE schemaname = 'public'",
      { type: QueryTypes.SELECT }
    );
    
    for (const table of tables) {
      if (table.tablename !== 'spatial_ref_sys') {
        await sequelize.query(`DROP TABLE IF EXISTS "${table.tablename}" CASCADE`);
        console.log(`🗑️  Dropped table: ${table.tablename}`);
      }
    }
    
    console.log('✅ Database reset completed');
    console.log('📦 Run "npm run db:create" to recreate tables');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Database reset failed:', error);
    process.exit(1);
  }
};

// Run reset
resetDatabase();
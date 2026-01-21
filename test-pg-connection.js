const { Client } = require('pg');
require('dotenv').config();

async function testConnection() {
  console.log('🔍 Testing PostgreSQL Connection on Windows...\n');
  
  const client = new Client({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD
  });
  
  try {
    console.log('Connecting to PostgreSQL...');
    await client.connect();
    console.log('✅ Connected successfully!');
    
    // Test query
    const res = await client.query('SELECT version()');
    console.log('✅ PostgreSQL Version:', res.rows[0].version.split(',')[0]);
    
    // List databases
    const dbs = await client.query('SELECT datname FROM pg_database');
    console.log('✅ Available databases:', dbs.rows.map(r => r.datname).join(', '));
    
    // Check our database
    const ourDB = dbs.rows.find(r => r.datname === process.env.DB_NAME);
    console.log(`✅ CorpsLink database (${process.env.DB_NAME}): ${ourDB ? 'Exists' : 'Missing'}`);
    
    if (!ourDB) {
      console.log('\n⚠️  Database not found. Creating...');
      await client.query(`CREATE DATABASE ${process.env.DB_NAME}`);
      console.log('✅ Database created successfully');
    }
    
    await client.end();
    console.log('\n🎉 PostgreSQL is ready for CorpsLink!');
    
  } catch (error) {
    console.error('❌ Connection failed:', error.message);
    
    console.log('\n🔧 Troubleshooting:');
    console.log('1. Check PostgreSQL service is running');
    console.log('2. Verify credentials in .env file:');
    console.log(`   Host: ${process.env.DB_HOST}`);
    console.log(`   Port: ${process.env.DB_PORT}`);
    console.log(`   User: ${process.env.DB_USER}`);
    console.log(`   DB Name: ${process.env.DB_NAME}`);
    console.log('3. Test with pgAdmin GUI');
    console.log('4. Check Windows Firewall (Port 5432)');
    
    process.exit(1);
  }
}

testConnection();
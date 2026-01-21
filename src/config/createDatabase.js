const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: 'postgres' // Connect to default database first
});

const createDatabase = async () => {
  try {
    console.log('📦 Creating database...');
    
    // Create database if it doesn't exist
    await pool.query(`CREATE DATABASE ${process.env.DB_NAME};`);
    console.log('✅ Database created');
    
    // Connect to the new database
    const dbPool = new Pool({
      host: process.env.DB_HOST,
      port: process.env.DB_PORT,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME
    });
    
    // Execute schema SQL
    const schemaSQL = `
      -- Users Table
      CREATE TABLE IF NOT EXISTS users (
          id SERIAL PRIMARY KEY,
          nysc_state_code VARCHAR(20) UNIQUE NOT NULL,
          password_hash VARCHAR(255) NOT NULL,
          display_name VARCHAR(100) DEFAULT 'Corps Member',
          avatar_url VARCHAR(500),
          batch CHAR(1) CHECK (batch IN ('A', 'B', 'C')),
          is_online BOOLEAN DEFAULT false,
          last_seen TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      -- Chats Table
      CREATE TABLE IF NOT EXISTS chats (
          id SERIAL PRIMARY KEY,
          is_group BOOLEAN DEFAULT false,
          group_name VARCHAR(100),
          group_avatar VARCHAR(500),
          last_message_id INTEGER,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      -- Chat Participants (Many-to-Many)
      CREATE TABLE IF NOT EXISTS chat_participants (
          id SERIAL PRIMARY KEY,
          chat_id INTEGER REFERENCES chats(id) ON DELETE CASCADE,
          user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
          joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          UNIQUE(chat_id, user_id)
      );

      -- Messages Table
      CREATE TABLE IF NOT EXISTS messages (
          id SERIAL PRIMARY KEY,
          chat_id INTEGER REFERENCES chats(id) ON DELETE CASCADE,
          sender_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
          content TEXT,
          message_type VARCHAR(20) DEFAULT 'text',
          media_url VARCHAR(500),
          file_name VARCHAR(255),
          file_size INTEGER,
          is_read BOOLEAN DEFAULT false,
          read_at TIMESTAMP,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      -- Add foreign key for last_message_id
      ALTER TABLE chats 
      ADD CONSTRAINT fk_last_message 
      FOREIGN KEY (last_message_id) 
      REFERENCES messages(id) 
      ON DELETE SET NULL;

      -- Calls Table
      CREATE TABLE IF NOT EXISTS calls (
          id SERIAL PRIMARY KEY,
          caller_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
          receiver_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
          call_type VARCHAR(10) CHECK (call_type IN ('voice', 'video')),
          status VARCHAR(20) CHECK (status IN ('initiated', 'ringing', 'answered', 'missed', 'ended', 'rejected')),
          duration INTEGER DEFAULT 0,
          sdp_offer TEXT,
          sdp_answer TEXT,
          ice_candidates JSONB,
          started_at TIMESTAMP,
          ended_at TIMESTAMP,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      -- Contacts Table
      CREATE TABLE IF NOT EXISTS contacts (
          id SERIAL PRIMARY KEY,
          user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
          contact_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
          is_blocked BOOLEAN DEFAULT false,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          UNIQUE(user_id, contact_id)
      );

      -- Media Table
      CREATE TABLE IF NOT EXISTS media (
          id SERIAL PRIMARY KEY,
          user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
          chat_id INTEGER REFERENCES chats(id) ON DELETE CASCADE,
          file_url VARCHAR(500) NOT NULL,
          file_type VARCHAR(50),
          file_name VARCHAR(255),
          file_size INTEGER,
          uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      -- Indexes for better performance
      CREATE INDEX idx_messages_chat_id ON messages(chat_id);
      CREATE INDEX idx_messages_sender_id ON messages(sender_id);
      CREATE INDEX idx_messages_created_at ON messages(created_at);
      CREATE INDEX idx_chats_last_message_id ON chats(last_message_id);
      CREATE INDEX idx_calls_caller_id ON calls(caller_id);
      CREATE INDEX idx_calls_receiver_id ON calls(receiver_id);
      CREATE INDEX idx_calls_created_at ON calls(created_at);
      CREATE INDEX idx_users_nysc_state_code ON users(nysc_state_code);
      CREATE INDEX idx_users_is_online ON users(is_online);
    `;
    
    await dbPool.query(schemaSQL);
    console.log('✅ Database schema created');
    
    // Insert sample data (optional)
    const sampleDataSQL = `
      -- Insert sample users (passwords are 'password123')
      INSERT INTO users (nysc_state_code, password_hash, display_name, batch, is_online) VALUES
      ('AB/23B/1234', '$2a$10$N9qo8uLOickgx2ZMRZoMy.MrqK.3.6Z1zXjJZ.kB.7.9J.8F.1234', 'Adebayo Johnson', 'B', true),
      ('FC/23A/1024', '$2a$10$N9qo8uLOickgx2ZMRZoMy.MrqK.3.6Z1zXjJZ.kB.7.9J.8F.1234', 'Fatima Chukwu', 'A', false),
      ('LA/23C/5678', '$2a$10$N9qo8uLOickgx2ZMRZoMy.MrqK.3.6Z1zXjJZ.kB.7.9J.8F.1234', 'Lagos Batch A Group', 'C', true)
      ON CONFLICT (nysc_state_code) DO NOTHING;
    `;
    
    await dbPool.query(sampleDataSQL);
    console.log('✅ Sample data inserted');
    
    console.log('🎉 Database setup completed successfully!');
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Error setting up database:', error.message);
    process.exit(1);
  }
};

createDatabase();
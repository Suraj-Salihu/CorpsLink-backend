const { sequelize } = require('../config/database');
const { DataTypes } = require('sequelize');

console.log('��� Loading database models...');

// Track loaded models
const db = { sequelize };

// List of model files to load (excluding index.js)
const modelFiles = [
  'User.js',
  'Chat.js', 
  'Message.js',
  'Call.js',
  'Contact.js',
  'Media.js',
  'ChatParticipant.js'
];

// Clear require cache for User.js to ensure fresh load
delete require.cache[require.resolve('./User.js')];

// Load each model
modelFiles.forEach(filename => {
  try {
    console.log(`  Loading ${filename}...`);
    const modelFunc = require(`./${filename.replace('.js', '')}`);
    
    if (typeof modelFunc === 'function') {
      const model = modelFunc(sequelize, DataTypes);
      db[model.name] = model;
      console.log(`    ✓ Loaded: ${model.name}`);
    } else {
      console.log(`    ✗ ${filename} doesn't export a function`);
    }
  } catch (error) {
    console.log(`    ✗ Error loading ${filename}: ${error.message}`);
    console.log(`    Stack: ${error.stack}`);
  }
});

console.log('��� Setting up associations...');

// Setup associations for loaded models
Object.keys(db).forEach(key => {
  const model = db[key];
  if (model && typeof model.associate === 'function') {
    try {
      model.associate(db);
      console.log(`    ✓ Associated: ${key}`);
    } catch (error) {
      console.log(`    ✗ Error associating ${key}: ${error.message}`);
      console.log(`    Stack: ${error.stack}`);
    }
  }
});

// Add setupAssociations for compatibility
db.setupAssociations = () => {
  console.log('Associations already set up');
};

console.log('✅ Database models ready');
module.exports = db;
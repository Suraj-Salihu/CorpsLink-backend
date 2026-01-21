const { sequelize } = require('./src/config/database');
const { DataTypes } = require('sequelize');

console.log('Testing model loading...\n');

const models = ['User', 'Chat', 'Message', 'Call', 'Contact', 'Media', 'ChatParticipant'];

models.forEach(modelName => {
  try {
    console.log(`Testing ${modelName}...`);
    const modelFunc = require(`./src/models/${modelName}`);
    console.log(`  ✓ Loaded: ${typeof modelFunc}`);
    
    if (typeof modelFunc === 'function') {
      const model = modelFunc(sequelize, DataTypes);
      console.log(`  ✓ Initialized: ${model.name}`);
    }
    console.log('');
  } catch (error) {
    console.log(`  ✗ Error: ${error.message}`);
    console.log('');
  }
});

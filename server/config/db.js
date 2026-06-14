const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

let isMongoConnected = false;

const connectDB = async () => {
  const mongoURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/rozgaar_dost';
  try {
    console.log(`Connecting to MongoDB at ${mongoURI}...`);
    // Set connection timeout short (3 seconds) so it fails fast if local Mongo isn't running
    await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 3000
    });
    isMongoConnected = true;
    console.log('MongoDB Connected Successfully!');
  } catch (err) {
    console.warn('WARNING: Failed to connect to MongoDB.');
    console.warn('Fallback activated: Using Local JSON File database instead.');
    isMongoConnected = false;
    
    // Ensure data directory exists for JSON DB
    const dataDir = path.join(__dirname, '../data');
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
  }
};

const getDbMode = () => isMongoConnected;

module.exports = { connectDB, getDbMode };

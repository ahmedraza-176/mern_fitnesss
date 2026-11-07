const mongoose = require('mongoose');
const { mongoUri } = require('./env');

async function connectDatabase() {
  mongoose.set('strictQuery', true);
  try {
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 });
  } catch (error) {
    throw new Error(`Could not connect to MongoDB at ${mongoUri}. Is MongoDB running? (${error.message})`);
  }
  console.log(`MongoDB connected: ${mongoose.connection.name}`);
}

module.exports = connectDatabase;

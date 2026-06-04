const mongoose = require('mongoose');

const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    console.warn('MONGO_URI is not set. Running in memory fallback mode.');
    return false;
  }

  try {
    await mongoose.connect(mongoUri);
    console.log('MongoDB connected');
    return true;
  } catch (error) {
    console.warn('MongoDB connection failed. Running in memory fallback mode.');
    console.warn(error.message);
    return false;
  }
};

module.exports = connectDB;

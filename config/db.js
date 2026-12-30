const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
  } catch (err) {
    if (process.env.NODE_ENV !== 'production') {
      console.error('MongoDB connection failed:', err.message);
    } else {
      console.error('MongoDB connection failed.');
    }

    process.exit(1);
  }
};

module.exports = connectDB;
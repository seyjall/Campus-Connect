require('dotenv').config();
const mongoose = require('mongoose');

const uri = process.env.MONGODB_URI;

async function connectDB() {
  try {
    await mongoose.connect(uri, {
        dbName: 'campusconnect'
    });
    console.log('Mongoose connected to Atlas');
  } catch (err) {
    console.error('Atlas connection error', err);
    throw err;
  }
}

module.exports = { connectDB };

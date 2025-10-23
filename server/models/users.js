// models/User.js
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, index: true },
    password: { type: String, required: true }, // hashed password
    year: {type: String, required: true }
    // name: { type: String },
    // createdAt: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

// Explicitly set collection name to "user"
module.exports = mongoose.model('User', userSchema, 'users');

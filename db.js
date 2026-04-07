
const express = require('express');
const mongoose = require('mongoose');



const app = express();

const mongoURL = process.env.MONGODB_URL_LOCAL;
// Get URL from .env
// const url = process.env.DB_URL;

// Connect to MongoDB
mongoose.connect(mongoURL);

const db = mongoose.connection;

db.on('connected', () => {
  console.log('✅ Connected to MongoDB');
});

db.on('error', (err) => {
  console.error('❌ Error connecting:', err);
});

db.on('disconnected', () => {
  console.log('⚠️ Disconnected');
});

module.exports = db;
console.log("DB URL from db.js:", process.env.MONGODB_URL_LOCAL);
require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
// Import routes
const authRoutes = require('./routes/authRoutes');
app.use('/api/auth', authRoutes);

// Initialize app


// Middleware
app.use(cors());
app.use(express.json());

// Validate authRoutes is an Express router/middleware
const isUsableRouter = authRoutes &&
  (typeof authRoutes === 'function' || typeof authRoutes.use === 'function' || typeof authRoutes.handle === 'function');

if (!isUsableRouter) {
  console.error('Invalid export from ./routes/authRoutes.js — expected an Express router or middleware function. Fix that file and restart.');
  process.exit(1); // exit so we don't run without correct routes
} else {
  app.use('/api/auth', authRoutes);
}

// Default route
app.get('/', (req, res) => {
  res.send('TaskSphere backend is running!');
});

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || '';

function isValidMongoUri(uri) {
  return typeof uri === 'string' && /^mongodb(?:\+srv)?:\/\//.test(uri);
}

async function startServer() {
  if (!MONGO_URI) {
    throw new Error('MONGO_URI is not set. Set MONGO_URI in your .env (must start with "mongodb://" or "mongodb+srv://").');
  }

  if (!isValidMongoUri(MONGO_URI)) {
    throw new Error('MONGO_URI is invalid. It must start with "mongodb://" or "mongodb+srv://".');
  }

  // attempt DB connection (will throw on failure)
  await mongoose.connect(MONGO_URI);
  console.log('✅ Connected to MongoDB');

  app.listen(PORT, () => {
    console.log(`✅ Server running on port ${PORT}`);
  });
}

// Only start the server when this file is the entry point
if (require.main === module) {
  startServer().catch(err => {
    console.error('❌ Startup error:', err.message || err);
    process.exit(1);
  });
}

module.exports = app;



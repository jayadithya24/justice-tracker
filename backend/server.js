const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

// Import routes
const authRoutes = require('./routes/auth');
const caseRoutes = require('./routes/cases');
const complaintRoutes = require('./routes/complaints');
const budgetRoutes = require('./routes/budget');

// Load environment variables
dotenv.config();

// Validate environment variable
if (!process.env.MONGODB_URI) {
  console.error('❌ MONGODB_URI is not defined in .env file');
  process.exit(1);
}

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection with Retry Logic
const connectDB = async () => {
  const maxRetries = 3;
  let retries = 0;

  const attemptConnection = async () => {
    try {
      console.log('🔄 Step 1: Initializing MongoDB connection...');
      console.log('📋 Step 2: Validating connection URI...');

      // Mask credentials before logging
      const maskedURI = process.env.MONGODB_URI.replace(
        /\/\/(.*?):(.*?)@/,
        '//*****:*****@'
      );

      console.log('📡 Using URI:', maskedURI);

      // Extract database name safely
      const dbNameMatch = process.env.MONGODB_URI.match(/\/([^/?]+)(\?|$)/);
      const dbName = dbNameMatch ? dbNameMatch[1] : 'Unknown';

      console.log('📝 Database name:', dbName);
      console.log('⏳ Step 3: Attempting to connect to MongoDB cluster...');

      const connection = await mongoose.connect(process.env.MONGODB_URI, {
        serverSelectionTimeoutMS: 15000,
        socketTimeoutMS: 45000,
      });

      console.log('✅ Step 4: Connection successful!');
      console.log('📊 Connection details:');
      console.log('   - Host:', connection.connection.host);
      console.log('   - Database:', connection.connection.name);
      console.log(
        '   - State:',
        connection.connection.readyState === 1 ? 'Connected' : 'Disconnected'
      );
      console.log('✨ MongoDB Connected Successfully\n');

      return true;
    } catch (err) {
      retries++;
      console.error(`❌ Connection attempt ${retries}/${maxRetries} failed`);
      console.error('📌 Error Message:', err.message);

      if (retries < maxRetries) {
        console.log('⏱️ Retrying in 5 seconds...\n');
        await new Promise(resolve => setTimeout(resolve, 5000));
        return attemptConnection();
      } else {
        console.error('❌ All connection attempts failed. Exiting...');
        process.exit(1);
      }
    }
  };

  await attemptConnection();
};

connectDB();

// Test route
app.get('/', (req, res) => {
  res.json({
    message: 'JusticeTrack API is running',
    status: 'OK',
    timestamp: new Date().toISOString(),
  });
});

// Health check route
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    mongodb:
      mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString(),
  });
});

// Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/cases', caseRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/budget', budgetRoutes);

// Start server
const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📝 Test the API: http://localhost:${PORT}/`);
  console.log(`💚 Health check: http://localhost:${PORT}/health`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    console.log('HTTP server closed');
    mongoose.connection.close(false, () => {
      console.log('MongoDB connection closed');
      process.exit(0);
    });
  });
});
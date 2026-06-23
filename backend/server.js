const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const dotenv = require('dotenv');
const path = require('path');
const { logError, logInfo } = require('./utils/logger');

dotenv.config();

// Validate required environment variables
const requiredEnvVars = ['MONGO_URI', 'JWT_SECRET', 'PORT'];
const missingEnvVars = requiredEnvVars.filter(v => !process.env[v]);
if (missingEnvVars.length > 0) {
  console.error(`Missing required environment variables: ${missingEnvVars.join(', ')}`);
  process.exit(1);
}

const app = express();

// Security middleware
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false,
}));

// CORS configuration
const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:3000,http://127.0.0.1:3000').split(',').map((o) => o.trim());
const corsOptions = {
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin) || allowedOrigins.includes('*')) {
      return callback(null, true);
    }
    return callback(new Error('CORS policy: origin not allowed'));
  },
  credentials: true,
  optionsSuccessStatus: 200,
};
app.use(cors(corsOptions));

// Compression middleware
app.use(compression());

// Rate limiting - only apply to auth routes in development
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 900000,
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => {
    // Skip rate limiting for public read endpoints
    const skipPaths = ['/api/departments'];
    return skipPaths.some((p) => req.path.startsWith(p.replace('/api', '')));
  },
});
app.use('/api/', limiter);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Ensure uploads/documents directory exists
const documentsDir = path.join(__dirname, 'uploads', 'documents');
if (!require('fs').existsSync(documentsDir)) {
  require('fs').mkdirSync(documentsDir, { recursive: true });
}

// Request logging
app.use((req, res, next) => {
  if (process.env.NODE_ENV !== 'production') {
    console.log(`${req.method} ${req.path}`);
  }
  next();
});

// ── Routes ──────────────────────────────────────
app.use('/api/auth',          require('./routes/auth'));
app.use('/api/student-auth',  require('./routes/studentAuth'));
app.use('/api/students',      require('./routes/students'));
app.use('/api/activities',    require('./routes/activities'));
app.use('/api/challenges',    require('./routes/challenges'));
app.use('/api/leaderboard',   require('./routes/leaderboard'));
app.use('/api/notifications', require('./routes/notifications'));
app.use('/api/content',       require('./routes/content'));
app.use('/api/analytics',     require('./routes/analytics'));
app.use('/api/reports',       require('./routes/reports'));
app.use('/api/student-portal',require('./routes/studentPortal'));
app.use('/api/feedback',      require('./routes/feedback'));
app.use('/api/attendance',    require('./routes/attendance'));
app.use('/api/leave',         require('./routes/leave'));
app.use('/api/parent',        require('./routes/parent'));
app.use('/api/contest',       require('./routes/contest'));
app.use('/api/engagement',    require('./routes/engagement'));
app.use('/api/library',       require('./routes/library'));
app.use('/api/faculty-auth',  require('./routes/facultyAuth'));
app.use('/api/faculty',       require('./routes/faculty'));
app.use('/api/faculty-dashboard', require('./routes/facultyDashboard'));
app.use('/api/departments',   require('./routes/departments'));
app.use('/api/courses',       require('./routes/courses'));
app.use('/api/exams',         require('./routes/exams'));
app.use('/api/fees',          require('./routes/fees'));
app.use('/api/assignments',   require('./routes/assignments'));
app.use('/api/mentorship', require('./routes/mentorship'));
app.use('/api/parent-portal', require('./routes/parentPortal'));
app.use('/api/opportunities', require('./routes/opportunities'));
app.use('/api/student-documents', require('./routes/studentDocuments'));

app.get('/', (req, res) => res.json({ 
  message: 'College ERP API',
  version: '1.0.0',
  status: 'operational'
}));

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Global error handler
app.use((err, req, res, next) => {
  logError(err, { path: req.path, method: req.method });
  res.status(err.status || 500).json({
    message: process.env.NODE_ENV === 'production' 
      ? 'Internal server error' 
      : err.message,
  });
});

// Database connection with retry logic
const connectDB = async (retries = 5) => {
  for (let i = 0; i < retries; i++) {
    try {
      await mongoose.connect(process.env.MONGO_URI, {
        maxPoolSize: 10, // Maintain up to 10 socket connections
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 45000, // Close sockets after 45 seconds of inactivity
        bufferCommands: false, // Disable mongoose buffering
      });
      logInfo('MongoDB Connected', { database: mongoose.connection.name });
      return;
    } catch (err) {
      logError(err, { attempt: i + 1, maxRetries: retries });
      if (i === retries - 1) {
        console.error('Failed to connect to MongoDB after multiple attempts');
        process.exit(1);
      }
      await new Promise(resolve => setTimeout(resolve, 5000));
    }
  }
};

connectDB().then(() => {
  const PORT = process.env.PORT || 5000;
  const server = app.listen(PORT, () => {
    logInfo('Server started', { port: PORT, env: process.env.NODE_ENV });
    console.log(`✅ Server running on port ${PORT}`);
    console.log(`✅ Environment: ${process.env.NODE_ENV}`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`❌ Port ${PORT} is already in use. Run: netstat -ano | findstr :${PORT} then taskkill /PID <pid> /F`);
      process.exit(1);
    } else {
      throw err;
    }
  });
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logInfo('SIGTERM received, shutting down gracefully');
  mongoose.connection.close(() => {
    console.log('MongoDB connection closed');
    process.exit(0);
  });
});

module.exports = app;
// ==========================================
// 1. LOAD ENVIRONMENT VARIABLES FIRST
// ==========================================
const dotenv = require('dotenv');
// This loads the .env file from the backend folder
dotenv.config(); 

// --- DEBUGGING START ---
console.log("\n--- SERVER STARTUP DEBUG ---");
if (!process.env.MONGODB_URI) {
  console.error("❌ ERROR: MONGODB_URI is missing in .env file!");
  console.error("   Using Fallback: mongodb://localhost:27017/marketplace");
} else {
  console.log("✅ SUCCESS: Found MONGODB_URI in .env");
  // Print first 20 chars to verify it's the online one (don't print full pass)
  console.log("   Target URL:", process.env.MONGODB_URI.substring(0, 25) + "...");
}
console.log("----------------------------\n");
// --- DEBUGGING END ---

const http = require('http');
const fs = require('fs');
const path = require('path');
const EventEmitter = require('events');
const express = require('express');
const bodyParser = require('body-parser');
const cookieParser = require('cookie-parser');
const session = require('express-session');
const cors = require('cors');
const mongoose = require('mongoose');
const socketIo = require('socket.io');

// Create logs folder immediately to prevent crash
const logsDir = path.join(__dirname, 'logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir);
}

// Import routes
const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const orderRoutes = require('./routes/orders');
const ratingRoutes = require('./routes/ratings');
const disputeRoutes = require('./routes/disputes');
const adminRoutes = require('./routes/admin');
const vendorRoutes = require('./routes/vendors');
const cartRoutes = require('./routes/cart');
const contactRoutes = require('./routes/contact');
const paymentRoutes = require('./routes/payment'); // Added Payment Route

// Import middleware
const { authenticate } = require('./middleware/auth');

// Create EventEmitter instance
const orderEventEmitter = new EventEmitter();

// Express app
const app = express();
const httpServer = http.createServer(app);

// ==========================================
// 2. CORS CONFIGURATION
// ==========================================
const allowedOrigins = [
  'http://localhost:5173', // Vite Local
  'http://localhost:3000', // Backend Local
  process.env.FRONTEND_URL || 'https://egmarketplace.netlify.app'
];

app.use(cors({
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);
    if (allowedOrigins.indexOf(origin) === -1) {
      // Optional: Allow anyway for dev, or restrict strictly
      return callback(null, true); 
    }
    return callback(null, true);
  },
  credentials: true
}));

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(session({
  secret: process.env.SESSION_SECRET || 'marketplace-secret-key-2025',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: process.env.NODE_ENV === 'production', maxAge: 24 * 60 * 60 * 1000 }
}));

// Logging middleware
app.use((req, res, next) => {
  const logMessage = `${new Date().toISOString()} - ${req.method} ${req.url}\n`;
  fs.appendFile(path.join(__dirname, 'logs', 'order-log.txt'), logMessage, (err) => {
    if (err) console.error('Logging error:', err);
  });
  next();
});

// ==========================================
// 3. MONGODB CONNECTION
// ==========================================
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/marketplace';

mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  serverSelectionTimeoutMS: 5000, // Timeout faster if fail
})
  .then(() => console.log('✅ MongoDB connected successfully'))
  .catch(err => {
    console.error('❌ MongoDB connection error:', err.message);
  });

// Root Route
app.get('/', (req, res) => {
  res.send('Welcome to Eg Marketplace API');
});

// ==========================================
// 4. REGISTER ROUTES
// ==========================================
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/ratings', ratingRoutes);
app.use('/api/disputes', disputeRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/vendors', vendorRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/payment', paymentRoutes); 

// ==========================================
// 5. SOCKET.IO SETUP
// ==========================================
const io = socketIo(httpServer, {
  cors: {
    origin: allowedOrigins,
    credentials: true,
    methods: ["GET", "POST"]
  }
});

io.on('connection', (socket) => {
  console.log('🔌 User connected:', socket.id);

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });

  orderEventEmitter.on('orderPlaced', (orderData) => {
    io.emit('newOrder', orderData);
  });
  orderEventEmitter.on('orderStatusUpdated', (orderData) => {
    io.emit('orderUpdate', orderData);
  });
  orderEventEmitter.on('disputeCreated', (disputeData) => {
    io.emit('newDispute', disputeData);
  });
  orderEventEmitter.on('disputeResolved', (disputeData) => {
    io.emit('disputeUpdate', disputeData);
  });
});

// Global Emitter
global.orderEventEmitter = orderEventEmitter;

// Start Server
const PORT = process.env.PORT || 3000;
httpServer.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});

module.exports = { app, io, orderEventEmitter };
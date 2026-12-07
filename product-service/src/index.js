require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const { connectRedis } = require('./config/redis');
const productRoutes = require('./routes/products');

const app = express();
const PORT = process.env.PRODUCT_SERVICE_PORT || 5001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Routes
app.use('/api/products', productRoutes);

// Health Check
app.get('/health', (req, res) => {
  res.json({
    service: 'product-service',
    status: 'healthy',
    timestamp: new Date().toISOString(),
  });
});

// Start server
const startServer = async () => {
  await connectRedis();

  app.listen(PORT, () => {
    console.log(`🚀 Product Service running on port ${PORT}`);
  });
};

startServer();

const express = require('express');
const router = express.Router();
const Product = require('../models/product');
const { redisClient } = require('../config/redis');

const CACHE_TTL = 60; // Cache for 60 seconds

// GET /api/products - Get all products (with caching)
router.get('/', async (req, res) => {
  try {
    // Check Redis cache first
    const cached = await redisClient.get('products:all');
    if (cached) {
      console.log('📋 Serving products from cache');
      return res.json({
        source: 'cache',
        data: JSON.parse(cached),
      });
    }

    // If not in cache, query database
    const products = await Product.getAll();

    // Store in Redis cache
    await redisClient.setEx('products:all', CACHE_TTL, JSON.stringify(products));

    console.log('📋 Serving products from database');
    res.json({
      source: 'database',
      data: products,
    });
  } catch (err) {
    console.error('Error fetching products:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/products/:id - Get single product
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Check cache
    const cached = await redisClient.get(`products:${id}`);
    if (cached) {
      return res.json({ source: 'cache', data: JSON.parse(cached) });
    }

    const product = await Product.getById(id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // Cache the product
    await redisClient.setEx(`products:${id}`, CACHE_TTL, JSON.stringify(product));

    res.json({ source: 'database', data: product });
  } catch (err) {
    console.error('Error fetching product:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/products - Create a product
router.post('/', async (req, res) => {
  try {
    const { name, description, price, stock, image_url } = req.body;

    if (!name || !price) {
      return res.status(400).json({ error: 'Name and price are required' });
    }

    const product = await Product.create({ name, description, price, stock, image_url });

    // Invalidate the "all products" cache
    await redisClient.del('products:all');

    res.status(201).json({ data: product });
  } catch (err) {
    console.error('Error creating product:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT /api/products/:id - Update a product
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, price, stock, image_url } = req.body;

    const product = await Product.update(id, { name, description, price, stock, image_url });
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // Invalidate caches
    await redisClient.del('products:all');
    await redisClient.del(`products:${id}`);

    res.json({ data: product });
  } catch (err) {
    console.error('Error updating product:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /api/products/:id - Delete a product
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.delete(id);

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // Invalidate caches
    await redisClient.del('products:all');
    await redisClient.del(`products:${id}`);

    res.json({ message: 'Product deleted', data: product });
  } catch (err) {
    console.error('Error deleting product:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;

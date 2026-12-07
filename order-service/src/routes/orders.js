const express = require('express');
const router = express.Router();
const Order = require('../models/order');
const { publishEvent } = require('../config/rabbitmq');
const { redisClient } = require('../config/redis');

const CACHE_TTL = 30;

// GET /api/orders - Get all orders
router.get('/', async (req, res) => {
  try {
    const cached = await redisClient.get('orders:all');
    if (cached) {
      return res.json({ source: 'cache', data: JSON.parse(cached) });
    }

    const orders = await Order.getAll();
    await redisClient.setEx('orders:all', CACHE_TTL, JSON.stringify(orders));

    res.json({ source: 'database', data: orders });
  } catch (err) {
    console.error('Error fetching orders:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/orders/:id - Get single order
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const cached = await redisClient.get(`orders:${id}`);
    if (cached) {
      return res.json({ source: 'cache', data: JSON.parse(cached) });
    }

    const order = await Order.getById(id);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    await redisClient.setEx(`orders:${id}`, CACHE_TTL, JSON.stringify(order));
    res.json({ source: 'database', data: order });
  } catch (err) {
    console.error('Error fetching order:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/orders - Create an order 🔥 Publishes to RabbitMQ!
router.post('/', async (req, res) => {
  try {
    const { customer_name, customer_email, items } = req.body;

    if (!customer_name || !customer_email || !items || items.length === 0) {
      return res.status(400).json({ error: 'customer_name, customer_email, and items are required' });
    }

    const order = await Order.create({ customer_name, customer_email, items });

    // 📨 Publish "order.created" event to RabbitMQ
    await publishEvent('order.created', {
      order_id: order.id,
      customer_name,
      customer_email,
      total_amount: order.total_amount,
      items: order.items,
      timestamp: new Date().toISOString(),
    });

    // Invalidate cache
    await redisClient.del('orders:all');
    await redisClient.del('products:all');

    res.status(201).json({ data: order });
  } catch (err) {
    console.error('Error creating order:', err);
    res.status(500).json({ error: err.message || 'Internal server error' });
  }
});

// PUT /api/orders/:id/status - Update order status
router.put('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: `Status must be one of: ${validStatuses.join(', ')}` });
    }

    const order = await Order.updateStatus(id, status);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // 📨 Publish event to RabbitMQ
    const eventType = status === 'cancelled' ? 'order.cancelled' : 'order.updated';
    await publishEvent(eventType, {
      order_id: order.id,
      customer_email: order.customer_email,
      status: order.status,
      timestamp: new Date().toISOString(),
    });

    // Invalidate cache
    await redisClient.del('orders:all');
    await redisClient.del(`orders:${id}`);

    res.json({ data: order });
  } catch (err) {
    console.error('Error updating order:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /api/orders/:id - Cancel an order
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const order = await Order.delete(id);

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // 📨 Publish cancellation event
    await publishEvent('order.cancelled', {
      order_id: order.id,
      customer_email: order.customer_email,
      timestamp: new Date().toISOString(),
    });

    // Invalidate cache
    await redisClient.del('orders:all');
    await redisClient.del(`orders:${id}`);

    res.json({ message: 'Order cancelled', data: order });
  } catch (err) {
    console.error('Error cancelling order:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;

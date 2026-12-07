const pool = require('../config/database');

const Order = {
  // Get all orders
  async getAll() {
    const result = await pool.query(`
      SELECT o.*, 
        json_agg(json_build_object(
          'id', oi.id,
          'product_id', oi.product_id,
          'quantity', oi.quantity,
          'price', oi.price
        )) AS items
      FROM orders o
      LEFT JOIN order_items oi ON o.id = oi.order_id
      GROUP BY o.id
      ORDER BY o.created_at DESC
    `);
    return result.rows;
  },

  // Get order by ID
  async getById(id) {
    const result = await pool.query(`
      SELECT o.*, 
        json_agg(json_build_object(
          'id', oi.id,
          'product_id', oi.product_id,
          'quantity', oi.quantity,
          'price', oi.price
        )) AS items
      FROM orders o
      LEFT JOIN order_items oi ON o.id = oi.order_id
      WHERE o.id = $1
      GROUP BY o.id
    `, [id]);
    return result.rows[0];
  },

  // Create order with items (transaction)
  async create({ customer_name, customer_email, items }) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // Calculate total
      let total_amount = 0;
      for (const item of items) {
        const product = await client.query('SELECT price, stock FROM products WHERE id = $1', [item.product_id]);
        if (!product.rows[0]) throw new Error(`Product ${item.product_id} not found`);
        if (product.rows[0].stock < item.quantity) throw new Error(`Insufficient stock for product ${item.product_id}`);
        total_amount += product.rows[0].price * item.quantity;
      }

      // Create order
      const orderResult = await client.query(
        'INSERT INTO orders (customer_name, customer_email, total_amount) VALUES ($1, $2, $3) RETURNING *',
        [customer_name, customer_email, total_amount]
      );
      const order = orderResult.rows[0];

      // Create order items & update stock
      const orderItems = [];
      for (const item of items) {
        const product = await client.query('SELECT price FROM products WHERE id = $1', [item.product_id]);

        const itemResult = await client.query(
          'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES ($1, $2, $3, $4) RETURNING *',
          [order.id, item.product_id, item.quantity, product.rows[0].price]
        );
        orderItems.push(itemResult.rows[0]);

        // Decrease stock
        await client.query(
          'UPDATE products SET stock = stock - $1 WHERE id = $2',
          [item.quantity, item.product_id]
        );
      }

      await client.query('COMMIT');
      return { ...order, items: orderItems };
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  },

  // Update order status
  async updateStatus(id, status) {
    const result = await pool.query(
      'UPDATE orders SET status=$1, updated_at=CURRENT_TIMESTAMP WHERE id=$2 RETURNING *',
      [status, id]
    );
    return result.rows[0];
  },

  // Delete/Cancel order
  async delete(id) {
    const result = await pool.query(
      "UPDATE orders SET status='cancelled', updated_at=CURRENT_TIMESTAMP WHERE id=$1 RETURNING *",
      [id]
    );
    return result.rows[0];
  },
};

module.exports = Order;

const pool = require('../config/database');

const Product = {
  // Get all products
  async getAll() {
    const result = await pool.query(
      'SELECT * FROM products ORDER BY created_at DESC'
    );
    return result.rows;
  },

  // Get product by ID
  async getById(id) {
    const result = await pool.query(
      'SELECT * FROM products WHERE id = $1',
      [id]
    );
    return result.rows[0];
  },

  // Create a new product
  async create({ name, description, price, stock, image_url }) {
    const result = await pool.query(
      `INSERT INTO products (name, description, price, stock, image_url)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [name, description, price, stock, image_url]
    );
    return result.rows[0];
  },

  // Update a product
  async update(id, { name, description, price, stock, image_url }) {
    const result = await pool.query(
      `UPDATE products 
       SET name=$1, description=$2, price=$3, stock=$4, image_url=$5, updated_at=CURRENT_TIMESTAMP
       WHERE id=$6 RETURNING *`,
      [name, description, price, stock, image_url, id]
    );
    return result.rows[0];
  },

  // Delete a product
  async delete(id) {
    const result = await pool.query(
      'DELETE FROM products WHERE id = $1 RETURNING *',
      [id]
    );
    return result.rows[0];
  },
};

module.exports = Product;

-- ============================================
-- ShopStream Database Initialization
-- ============================================

-- Products Table
CREATE TABLE IF NOT EXISTS products (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    stock INTEGER DEFAULT 0,
    image_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Orders Table
CREATE TABLE IF NOT EXISTS orders (
    id SERIAL PRIMARY KEY,
    customer_name VARCHAR(255) NOT NULL,
    customer_email VARCHAR(255) NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL,
    status VARCHAR(50) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Order Items Table
CREATE TABLE IF NOT EXISTS order_items (
    id SERIAL PRIMARY KEY,
    order_id INTEGER REFERENCES orders(id) ON DELETE CASCADE,
    product_id INTEGER REFERENCES products(id),
    quantity INTEGER NOT NULL,
    price DECIMAL(10,2) NOT NULL
);

-- Seed Products
INSERT INTO products (name, description, price, stock, image_url) VALUES
('Wireless Headphones', 'Premium noise-cancelling wireless headphones', 99.99, 50, 'https://via.placeholder.com/200'),
('Mechanical Keyboard', 'RGB mechanical gaming keyboard', 149.99, 30, 'https://via.placeholder.com/200'),
('USB-C Hub', '7-in-1 USB-C multiport adapter', 49.99, 100, 'https://via.placeholder.com/200'),
('Webcam HD', '1080p HD webcam with microphone', 79.99, 45, 'https://via.placeholder.com/200'),
('Mouse Pad XL', 'Extended gaming mouse pad', 24.99, 200, 'https://via.placeholder.com/200'),
('Monitor Stand', 'Adjustable aluminum monitor stand', 59.99, 60, 'https://via.placeholder.com/200');

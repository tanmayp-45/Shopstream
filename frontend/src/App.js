import React, { useState } from 'react';
import ProductList from './components/ProductList';
import Cart from './components/Cart';
import OrderList from './components/OrderList';

const App = () => {
  const [cart, setCart] = useState([]);
  const [activeTab, setActiveTab] = useState('products');
  const [orderRefresh, setOrderRefresh] = useState(0);

  const handleAddToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product_id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product_id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product_id: product.id, name: product.name, price: parseFloat(product.price), quantity: 1 }];
    });
  };

  return (
    <div>
      <style>{`
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Inter', sans-serif; background: #0f172a; color: #e2e8f0; }
        
        .navbar {
          background: linear-gradient(135deg, #1e293b, #334155);
          padding: 1rem 2rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 2px solid #3b82f6;
        }
        .navbar h1 { font-size: 1.5rem; }
        .navbar h1 span { color: #3b82f6; }
        .nav-tabs { display: flex; gap: 0.5rem; }
        .nav-tab {
          padding: 0.5rem 1rem;
          border: 1px solid #475569;
          border-radius: 8px;
          cursor: pointer;
          background: transparent;
          color: #e2e8f0;
          font-size: 0.9rem;
          transition: all 0.2s;
        }
        .nav-tab:hover { border-color: #3b82f6; }
        .nav-tab.active { background: #3b82f6; border-color: #3b82f6; color: white; }

        .container { max-width: 1200px; margin: 0 auto; padding: 2rem; }
        .main-layout { display: grid; grid-template-columns: 1fr 350px; gap: 2rem; }
        
        h2 { margin-bottom: 1rem; font-size: 1.3rem; }
        .badge {
          font-size: 0.75rem;
          background: #3b82f6;
          padding: 0.2rem 0.6rem;
          border-radius: 12px;
          margin-left: 0.5rem;
        }

        .product-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 1rem; }
        .product-card {
          background: #1e293b;
          border: 1px solid #334155;
          border-radius: 12px;
          padding: 1.2rem;
          transition: transform 0.2s, border-color 0.2s;
        }
        .product-card:hover { transform: translateY(-3px); border-color: #3b82f6; }
        .product-image { font-size: 2.5rem; text-align: center; margin-bottom: 0.8rem; }
        .product-card h3 { font-size: 1rem; margin-bottom: 0.4rem; }
        .description { font-size: 0.8rem; color: #94a3b8; margin-bottom: 0.8rem; }
        .product-footer { display: flex; justify-content: space-between; margin-bottom: 0.8rem; }
        .price { color: #10b981; font-weight: 700; font-size: 1.1rem; }
        .stock { color: #94a3b8; font-size: 0.8rem; }

        .btn {
          width: 100%;
          padding: 0.6rem;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 600;
          font-size: 0.85rem;
          transition: all 0.2s;
        }
        .btn-primary { background: #3b82f6; color: white; }
        .btn-primary:hover { background: #2563eb; }
        .btn-success { background: #10b981; color: white; }
        .btn-success:hover { background: #059669; }
        .btn-danger { background: #ef4444; color: white; padding: 0.3rem 0.6rem; width: auto; }
        .btn-sm { font-size: 0.75rem; }
        .btn:disabled { opacity: 0.5; cursor: not-allowed; }

        .cart {
          background: #1e293b;
          border: 1px solid #334155;
          border-radius: 12px;
          padding: 1.2rem;
          position: sticky;
          top: 1rem;
        }
        .cart-items { margin-bottom: 1rem; }
        .cart-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0.5rem 0;
          border-bottom: 1px solid #334155;
          font-size: 0.85rem;
        }
        .cart-total {
          text-align: right;
          font-size: 1.1rem;
          color: #10b981;
          margin: 0.8rem 0;
          padding-top: 0.5rem;
          border-top: 2px solid #3b82f6;
        }
        .empty-cart { color: #64748b; text-align: center; padding: 1rem; }

        .checkout-form { display: flex; flex-direction: column; gap: 0.5rem; }
        .checkout-form input {
          padding: 0.6rem;
          border: 1px solid #475569;
          border-radius: 8px;
          background: #0f172a;
          color: #e2e8f0;
          font-size: 0.85rem;
        }
        .checkout-form input:focus { outline: none; border-color: #3b82f6; }

        .alert {
          padding: 0.7rem;
          border-radius: 8px;
          margin-bottom: 0.8rem;
          font-size: 0.85rem;
        }
        .alert-success { background: #064e3b; color: #6ee7b7; border: 1px solid #10b981; }
        .alert-error { background: #450a0a; color: #fca5a5; border: 1px solid #ef4444; }

        .orders-list { display: flex; flex-direction: column; gap: 1rem; }
        .order-card {
          background: #1e293b;
          border: 1px solid #334155;
          border-radius: 12px;
          padding: 1.2rem;
        }
        .order-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.8rem; }
        .order-id { font-weight: 700; font-size: 1rem; }
        .status-badge {
          padding: 0.25rem 0.75rem;
          border-radius: 20px;
          font-size: 0.75rem;
          font-weight: 600;
          color: white;
          text-transform: uppercase;
        }
        .order-details p { font-size: 0.85rem; color: #94a3b8; margin-bottom: 0.3rem; }
        .order-total { color: #10b981 !important; font-weight: 600; }
        .order-actions select {
          margin-top: 0.5rem;
          padding: 0.4rem;
          border-radius: 6px;
          border: 1px solid #475569;
          background: #0f172a;
          color: #e2e8f0;
          font-size: 0.8rem;
        }
        .loading, .error { text-align: center; padding: 2rem; font-size: 1.1rem; }

        .tech-banner {
          background: linear-gradient(135deg, #1e293b, #0f172a);
          border: 1px solid #334155;
          border-radius: 12px;
          padding: 1rem;
          margin-bottom: 1.5rem;
          display: flex;
          gap: 1rem;
          flex-wrap: wrap;
          justify-content: center;
        }
        .tech-tag {
          padding: 0.3rem 0.8rem;
          background: #334155;
          border-radius: 20px;
          font-size: 0.75rem;
          color: #94a3b8;
        }
      `}</style>

      <nav className="navbar">
        <h1>🛍️ Shop<span>Stream</span></h1>
        <div className="nav-tabs">
          <button
            className={`nav-tab ${activeTab === 'products' ? 'active' : ''}`}
            onClick={() => setActiveTab('products')}
          >
            🛍️ Shop
          </button>
          <button
            className={`nav-tab ${activeTab === 'orders' ? 'active' : ''}`}
            onClick={() => setActiveTab('orders')}
          >
            📋 Orders
          </button>
        </div>
      </nav>

      <div className="container">
        <div className="tech-banner">
          <span className="tech-tag">🐳 Docker</span>
          <span className="tech-tag">⚛️ React</span>
          <span className="tech-tag">🟢 Node.js</span>
          <span className="tech-tag">🐘 PostgreSQL</span>
          <span className="tech-tag">⚡ Redis</span>
          <span className="tech-tag">🐰 RabbitMQ</span>
          <span className="tech-tag">🌐 Nginx</span>
        </div>

        {activeTab === 'products' ? (
          <div className="main-layout">
            <ProductList onAddToCart={handleAddToCart} cart={cart} />
            <Cart
              cart={cart}
              onUpdateCart={setCart}
              onClearCart={() => setCart([])}
              onOrderPlaced={() => setOrderRefresh((r) => r + 1)}
            />
          </div>
        ) : (
          <OrderList refresh={orderRefresh} />
        )}
      </div>
    </div>
  );
};

export default App;

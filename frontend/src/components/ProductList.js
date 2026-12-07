import React, { useState, useEffect } from 'react';
import { productAPI } from '../api';

const ProductList = ({ onAddToCart, cart }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await productAPI.getAll();
      setProducts(res.data.data);
      setLoading(false);
    } catch (err) {
      setError('Failed to load products');
      setLoading(false);
    }
  };

  const getCartQty = (productId) => {
    const item = cart.find((i) => i.product_id === productId);
    return item ? item.quantity : 0;
  };

  if (loading) return <div className="loading">⏳ Loading products...</div>;
  if (error) return <div className="error">❌ {error}</div>;

  return (
    <div>
      <h2>🛍️ Products <span className="badge">{products.length} items</span></h2>
      <div className="product-grid">
        {products.map((product) => (
          <div key={product.id} className="product-card">
            <div className="product-image">📦</div>
            <h3>{product.name}</h3>
            <p className="description">{product.description}</p>
            <div className="product-footer">
              <span className="price">${parseFloat(product.price).toFixed(2)}</span>
              <span className="stock">Stock: {product.stock}</span>
            </div>
            <button
              className="btn btn-primary"
              onClick={() => onAddToCart(product)}
              disabled={product.stock <= 0}
            >
              {getCartQty(product.id) > 0
                ? `In Cart (${getCartQty(product.id)})`
                : product.stock > 0
                ? '🛒 Add to Cart'
                : 'Out of Stock'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProductList;

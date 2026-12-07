import React, { useState } from 'react';
import { orderAPI } from '../api';

const Cart = ({ cart, onUpdateCart, onClearCart, onOrderPlaced }) => {
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [placing, setPlacing] = useState(false);
  const [message, setMessage] = useState(null);

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleRemove = (productId) => {
    onUpdateCart(cart.filter((item) => item.product_id !== productId));
  };

  const handlePlaceOrder = async () => {
    if (!customerName || !customerEmail) {
      setMessage({ type: 'error', text: 'Please fill in your name and email' });
      return;
    }
    if (cart.length === 0) {
      setMessage({ type: 'error', text: 'Cart is empty!' });
      return;
    }

    setPlacing(true);
    try {
      const orderData = {
        customer_name: customerName,
        customer_email: customerEmail,
        items: cart.map((item) => ({
          product_id: item.product_id,
          quantity: item.quantity,
        })),
      };

      const res = await orderAPI.create(orderData);
      setMessage({
        type: 'success',
        text: `✅ Order #${res.data.data.id} placed! Total: $${parseFloat(res.data.data.total_amount).toFixed(2)}`,
      });
      setCustomerName('');
      setCustomerEmail('');
      onClearCart();
      onOrderPlaced();
    } catch (err) {
      setMessage({
        type: 'error',
        text: `❌ ${err.response?.data?.error || 'Failed to place order'}`,
      });
    }
    setPlacing(false);
  };

  return (
    <div className="cart">
      <h2>🛒 Cart ({cart.length} items)</h2>

      {message && (
        <div className={`alert alert-${message.type}`}>{message.text}</div>
      )}

      {cart.length === 0 ? (
        <p className="empty-cart">Your cart is empty</p>
      ) : (
        <>
          <div className="cart-items">
            {cart.map((item) => (
              <div key={item.product_id} className="cart-item">
                <div>
                  <strong>{item.name}</strong>
                  <span> x{item.quantity} — ${(item.price * item.quantity).toFixed(2)}</span>
                </div>
                <button className="btn btn-danger btn-sm" onClick={() => handleRemove(item.product_id)}>
                  ✕
                </button>
              </div>
            ))}
          </div>

          <div className="cart-total">
            <strong>Total: ${total.toFixed(2)}</strong>
          </div>

          <div className="checkout-form">
            <input
              type="text"
              placeholder="Your Name"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
            />
            <input
              type="email"
              placeholder="Your Email"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
            />
            <button
              className="btn btn-success"
              onClick={handlePlaceOrder}
              disabled={placing}
            >
              {placing ? '⏳ Placing Order...' : '✅ Place Order'}
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default Cart;

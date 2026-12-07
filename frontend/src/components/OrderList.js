import React, { useState, useEffect } from 'react';
import { orderAPI } from '../api';

const OrderList = ({ refresh }) => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, [refresh]);

  const fetchOrders = async () => {
    try {
      const res = await orderAPI.getAll();
      setOrders(res.data.data);
      setLoading(false);
    } catch (err) {
      setLoading(false);
    }
  };

  const handleStatusChange = async (orderId, status) => {
    try {
      await orderAPI.updateStatus(orderId, status);
      fetchOrders();
    } catch (err) {
      console.error('Failed to update status');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: '#f59e0b',
      confirmed: '#3b82f6',
      shipped: '#8b5cf6',
      delivered: '#10b981',
      cancelled: '#ef4444',
    };
    return colors[status] || '#6b7280';
  };

  if (loading) return <div className="loading">⏳ Loading orders...</div>;

  return (
    <div>
      <h2>📋 Orders <span className="badge">{orders.length} total</span></h2>
      {orders.length === 0 ? (
        <p>No orders yet. Place your first order! 🎉</p>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <div key={order.id} className="order-card">
              <div className="order-header">
                <span className="order-id">Order #{order.id}</span>
                <span
                  className="status-badge"
                  style={{ backgroundColor: getStatusColor(order.status) }}
                >
                  {order.status}
                </span>
              </div>
              <div className="order-details">
                <p>👤 {order.customer_name} | 📧 {order.customer_email}</p>
                <p className="order-total">💰 Total: ${parseFloat(order.total_amount).toFixed(2)}</p>
                <p className="order-date">📅 {new Date(order.created_at).toLocaleString()}</p>
              </div>
              {order.status !== 'delivered' && order.status !== 'cancelled' && (
                <div className="order-actions">
                  <select
                    onChange={(e) => handleStatusChange(order.id, e.target.value)}
                    defaultValue=""
                  >
                    <option value="" disabled>Update Status</option>
                    <option value="confirmed">✅ Confirmed</option>
                    <option value="shipped">📦 Shipped</option>
                    <option value="delivered">🎉 Delivered</option>
                    <option value="cancelled">❌ Cancelled</option>
                  </select>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OrderList;

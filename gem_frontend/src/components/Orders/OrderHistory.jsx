// components/Orders/OrderHistory.jsx

import 'jspdf-autotable'; // optional, for tables

import React, { useEffect, useState } from 'react';
import { api, baseURL } from '../../utils/api';

import jsPDF from 'jspdf';

const OrderHistory = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedOrder, setExpandedOrder] = useState(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [paymentDetails, setPaymentDetails] = useState({
    bankName: '',
    accountNumber: '',
    transactionId: '',
    paymentDate: '',
    amount: '',
    reference: ''
  });
  const [updatingPayment, setUpdatingPayment] = useState(false);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await api.get('/orders');
      
      if (response.data.success) {
        setOrders(response.data.data);
      } else {
        setError('Failed to fetch orders');
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
      if (error.response?.status === 401) {
        setError('Please login to view your orders');
      } else {
        setError('Error loading orders. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const toggleOrder = (orderId) => {
    setExpandedOrder(expandedOrder === orderId ? null : orderId);
  };

  const openPaymentModal = (order) => {
    setSelectedOrder(order);
    setPaymentDetails({
      bankName: '',
      accountNumber: '',
      transactionId: '',
      paymentDate: new Date().toISOString().split('T')[0],
      amount: order.total.toFixed(2),
      reference: `Payment for order #${order.orderNumber}`
    });
    setShowPaymentModal(true);
  };

  const closePaymentModal = () => {
    setShowPaymentModal(false);
    setSelectedOrder(null);
    setPaymentDetails({
      bankName: '',
      accountNumber: '',
      transactionId: '',
      paymentDate: '',
      amount: '',
      reference: ''
    });
  };

  const handlePaymentDetailsChange = (e) => {
    const { name, value } = e.target;
    setPaymentDetails(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const submitPaymentProof = async () => {
    if (!paymentDetails.bankName || !paymentDetails.transactionId || !paymentDetails.amount) {
      alert('Please fill in all required fields (Bank Name, Transaction ID, Amount)');
      return;
    }

    try {
      setUpdatingPayment(true);
      
      // Update payment status
      const response = await api.put(`/orders/${selectedOrder._id}/payment`, {
        status: 'completed',
        transactionId: paymentDetails.transactionId
      });
      
      if (response.data.success) {
        // Update the order in the state
        setOrders(prevOrders => 
          prevOrders.map(order => 
            order._id === selectedOrder._id ? response.data.data : order
          )
        );
        
        alert('Payment status updated successfully! Your payment is being verified.');
        closePaymentModal();
      } else {
        alert('Failed to update payment status');
      }
    } catch (error) {
      console.error('Error updating payment status:', error);
      alert('Error updating payment status. Please try again.');
    } finally {
      setUpdatingPayment(false);
    }
  };

 
 

const downloadInvoice = (orderId, orderNumber) => {
  try {
    const order = orders.find(o => o._id === orderId);
    if (!order) return;

    const doc = new jsPDF();

    // Title
    doc.setFontSize(18);
    doc.text('INVOICE', 105, 20, { align: 'center' });

    // Order info
    doc.setFontSize(12);
    doc.text(`Order Number: ${order.orderNumber}`, 20, 35);
    doc.text(`Date: ${formatDate(order.createdAt)}`, 20, 45);

    // Billing info
    doc.text('BILL TO:', 20, 60);
    doc.text(`${order.delivery.firstName} ${order.delivery.lastName}`, 20, 70);
    doc.text(`${order.delivery.email}`, 20, 80);
    doc.text(`${order.delivery.phone}`, 20, 90);
    doc.text(`${formatAddress(order.delivery)}`, 20, 100);

    // Draw table header
    const startY = 120;
    let y = startY;
    const colX = [20, 100, 130, 160]; // x positions for columns

    doc.setFont(undefined, 'bold');
    doc.text('Item', colX[0], y);
    doc.text('Qty', colX[1], y);
    doc.text('Price', colX[2], y);
    doc.text('Total', colX[3], y);

    y += 2;
    doc.setLineWidth(0.5);
    doc.line(20, y, 190, y); // underline header
    y += 6;
    doc.setFont(undefined, 'normal');

    // Draw items
    order.items.forEach(item => {
      doc.text(item.name, colX[0], y);
      doc.text(item.quantity.toString(), colX[1], y);
      doc.text(`£${item.price.toFixed(2)}`, colX[2], y);
      doc.text(`£${item.total.toFixed(2)}`, colX[3], y);
      y += 8;
    });

    y += 4;
    doc.line(20, y, 190, y); // line before summary
    y += 6;

    // Summary
    doc.text(`SUBTOTAL: £${order.subtotal.toFixed(2)}`, colX[3], y, { align: 'right' });
    y += 8;
    doc.text(`TAX: £${order.tax.toFixed(2)}`, colX[3], y, { align: 'right' });
    y += 8;
    doc.text(`SHIPPING: £${order.shippingCost.toFixed(2)}`, colX[3], y, { align: 'right' });
    y += 8;
    doc.setFont(undefined, 'bold');
    doc.text(`TOTAL: £${order.total.toFixed(2)}`, colX[3], y, { align: 'right' });
    doc.setFont(undefined, 'normal');

    y += 15;
    // Payment info
    doc.text(`Payment Method: ${order.payment.method.toUpperCase()}`, 20, y);
    y += 8;
    doc.text(`Payment Status: ${order.payment.status}`, 20, y);
    if (order.payment.transactionId) {
      y += 8;
      doc.text(`Transaction ID: ${order.payment.transactionId}`, 20, y);
    }

    // Footer
    y += 20;
    doc.text('Thank you for your order!', 105, y, { align: 'center' });

    // Save PDF
    doc.save(`invoice-${orderNumber}.pdf`);

  } catch (error) {
    console.error('Error downloading invoice:', error);
    alert('Failed to download invoice. Please try again.');
  }
};

  const getHelp = (orderNumber) => {
    alert(`Contact support for order ${orderNumber}\nEmail: support@yourstore.com\nPhone: 1-800-123-4567`);
  };

  const rateProducts = (order) => {
    alert(`Rating products for order ${order.orderNumber}`);
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { class: 'status-pending', text: 'Pending', icon: 'fas fa-clock' },
      confirmed: { class: 'status-confirmed', text: 'Confirmed', icon: 'fas fa-check-circle' },
      processing: { class: 'status-processing', text: 'Processing', icon: 'fas fa-cog' },
      shipped: { class: 'status-shipped', text: 'Shipped', icon: 'fas fa-truck' },
      delivered: { class: 'status-delivered', text: 'Delivered', icon: 'fas fa-box-check' },
      cancelled: { class: 'status-cancelled', text: 'Cancelled', icon: 'fas fa-times-circle' }
    };
    
    const config = statusConfig[status] || { class: 'status-default', text: status, icon: 'fas fa-info-circle' };
    return (
      <span className={`status-badge ${config.class}`}>
        <i className={`${config.icon} me-1`}></i>
        {config.text}
      </span>
    );
  };

  const getPaymentBadge = (paymentStatus) => {
    const paymentConfig = {
      pending: { class: 'payment-pending', text: 'Pending', icon: 'fas fa-clock' },
      completed: { class: 'payment-completed', text: 'Paid', icon: 'fas fa-check-circle' },
      failed: { class: 'payment-failed', text: 'Failed', icon: 'fas fa-exclamation-circle' },
      refunded: { class: 'payment-refunded', text: 'Refunded', icon: 'fas fa-undo' }
    };
    
    const config = paymentConfig[paymentStatus] || { class: 'payment-default', text: paymentStatus, icon: 'fas fa-info-circle' };
    return (
      <span className={`payment-badge ${config.class}`}>
        <i className={`${config.icon} me-1`}></i>
        {config.text}
      </span>
    );
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatAddress = (delivery) => {
    return `${delivery.address}, ${delivery.city}, ${delivery.postalCode}, ${delivery.country}`;
  };

  if (loading) {
    return (
      <>
        <style jsx>{`
          .orders-container {
            background: linear-gradient(135deg, #FAF9F6 0%, #F5F5DC 100%);
            min-height: 80vh;
            padding: 1.5rem 0;
          }

          .loading-container {
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            min-height: 50vh;
            background: white;
            border-radius: 15px;
            box-shadow: 0 6px 20px rgba(0, 91, 150, 0.1);
            margin: 1.5rem;
            padding: 2rem;
          }

          .loading-spinner {
            width: 50px;
            height: 50px;
            border: 3px solid #F5F5DC;
            border-top: 3px solid #005B96;
            border-radius: 50%;
            animation: spin 1s linear infinite;
            margin-bottom: 1rem;
          }

          .loading-text {
            color: #005B96;
            font-size: 1rem;
            font-weight: 500;
          }

          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
        <div className="orders-container">
          <div className="container">
            <div className="loading-container">
              <div className="loading-spinner"></div>
              <p className="loading-text">Loading your orders...</p>
            </div>
          </div>
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <style jsx>{`
          .orders-container {
            background: linear-gradient(135deg, #FAF9F6 0%, #F5F5DC 100%);
            min-height: 80vh;
            padding: 1.5rem 0;
          }

          .error-container {
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            min-height: 50vh;
            background: white;
            border-radius: 15px;
            box-shadow: 0 6px 20px rgba(0, 91, 150, 0.1);
            margin: 1.5rem;
            padding: 2rem;
            text-align: center;
          }

          .error-icon {
            font-size: 3rem;
            color: #dc3545;
            margin-bottom: 1rem;
          }

          .error-title {
            color: #005B96;
            font-size: 1.2rem;
            font-weight: 600;
            margin-bottom: 0.8rem;
          }

          .error-message {
            color: #7B3F00;
            font-size: 0.95rem;
            margin-bottom: 1.5rem;
          }

          .retry-button {
            background: linear-gradient(135deg, #005B96 0%, #3A6B35 100%);
            border: none;
            border-radius: 10px;
            padding: 0.7rem 1.5rem;
            font-size: 0.9rem;
            font-weight: 600;
            color: white;
            transition: all 0.3s ease;
            box-shadow: 0 3px 12px rgba(0, 91, 150, 0.25);
          }

          .retry-button:hover {
            transform: translateY(-2px);
            box-shadow: 0 5px 15px rgba(0, 91, 150, 0.35);
          }
        `}</style>
        <div className="orders-container">
          <div className="container">
            <div className="error-container">
              <i className="fas fa-exclamation-triangle error-icon"></i>
              <h4 className="error-title">Error Loading Orders</h4>
              <p className="error-message">{error}</p>
              <button className="btn retry-button" onClick={fetchOrders}>
                <i className="fas fa-redo me-1"></i>
                Try Again
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }

  if (orders.length === 0) {
    return (
      <>
        <style jsx>{`
          .orders-container {
            background: linear-gradient(135deg, #FAF9F6 0%, #F5F5DC 100%);
            min-height: 80vh;
            padding: 1.5rem 0;
          }

          .empty-container {
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            min-height: 50vh;
            background: white;
            border-radius: 15px;
            box-shadow: 0 6px 20px rgba(0, 91, 150, 0.1);
            margin: 1.5rem;
            padding: 2rem;
            text-align: center;
          }

          .empty-icon {
            font-size: 3rem;
            color: #005B96;
            margin-bottom: 1rem;
            opacity: 0.7;
          }

          .empty-title {
            color: #005B96;
            font-size: 1.4rem;
            font-weight: 700;
            margin-bottom: 0.8rem;
          }

          .empty-message {
            color: #7B3F00;
            font-size: 0.95rem;
            margin-bottom: 1.5rem;
          }

          .shop-button {
            background: linear-gradient(135deg, #005B96 0%, #3A6B35 100%);
            border: none;
            border-radius: 10px;
            padding: 0.8rem 1.5rem;
            font-size: 0.95rem;
            font-weight: 600;
            color: white;
            text-decoration: none;
            transition: all 0.3s ease;
            box-shadow: 0 3px 12px rgba(0, 91, 150, 0.25);
            display: inline-block;
          }

          .shop-button:hover {
            transform: translateY(-2px);
            box-shadow: 0 5px 15px rgba(0, 91, 150, 0.35);
            color: white;
            text-decoration: none;
          }
        `}</style>
        <div className="orders-container">
          <div className="container">
            <div className="empty-container">
              <i className="fas fa-shopping-bag empty-icon"></i>
              <h4 className="empty-title">No Orders Yet</h4>
              <p className="empty-message">You haven't placed any orders yet. Start shopping to see your order history here!</p>
              <a href="/products" className="shop-button">
                <i className="fas fa-shopping-cart me-1"></i>
                Start Shopping
              </a>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <style jsx>{`
        .orders-container {
          background: linear-gradient(135deg, #FAF9F6 0%, #F5F5DC 100%);
          min-height: 80vh;
          padding: 1.5rem 0;
        }

        .orders-header {
          text-align: center;
          margin-bottom: 2rem;
          padding: 1.5rem;
          background: white;
          border-radius: 15px;
          box-shadow: 0 6px 20px rgba(0, 91, 150, 0.1);
        }

        .orders-title {
          color: #005B96;
          font-weight: 700;
          font-size: 1.8rem;
          margin-bottom: 0.4rem;
        }

        .orders-subtitle {
          color: #7B3F00;
          font-size: 0.95rem;
        }

        .orders-actions {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.5rem;
          background: white;
          padding: 1.2rem;
          border-radius: 12px;
          box-shadow: 0 3px 12px rgba(0, 91, 150, 0.1);
        }

        .refresh-button {
          background: linear-gradient(135deg, #FFD700 0%, #FF8C00 100%);
          border: none;
          border-radius: 10px;
          padding: 0.6rem 1.2rem;
          font-weight: 600;
          font-size: 0.9rem;
          color: #7B3F00;
          transition: all 0.3s ease;
          box-shadow: 0 2px 8px rgba(255, 215, 0, 0.25);
        }

        .refresh-button:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(255, 215, 0, 0.35);
        }

        .order-card {
          background: white;
          border-radius: 15px;
          box-shadow: 0 6px 20px rgba(0, 91, 150, 0.1);
          margin-bottom: 1.2rem;
          border: none;
          overflow: hidden;
          transition: all 0.3s ease;
        }

        .order-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(0, 91, 150, 0.15);
        }

        .order-header {
          background: linear-gradient(135deg, #005B96 0%, #3A6B35 100%);
          color: white;
          padding: 1.2rem;
          cursor: pointer;
          transition: all 0.3s ease;
          position: relative;
          overflow: hidden;
        }

        .order-header::before {
          content: '';
          position: absolute;
          top: 0;
          left: -100%;
          width: 100%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent);
          transition: left 0.5s;
        }

        .order-header:hover::before {
          left: 100%;
        }

        .order-header-content {
          display: flex;
          justify-content: space-between;
          align-items: center;
          position: relative;
          z-index: 1;
        }

        .order-info {
          display: flex;
          flex-direction: column;
          gap: 0.4rem;
        }

        .order-number {
          font-weight: 700;
          font-size: 1rem;
        }

        .order-date {
          opacity: 0.8;
          font-size: 0.85rem;
        }

        .order-badges {
          display: flex;
          align-items: center;
          gap: 0.8rem;
          flex-wrap: wrap;
        }

        .order-total {
          font-weight: 700;
          font-size: 1.1rem;
          color: #FFD700;
        }

        .status-badge, .payment-badge {
          padding: 0.3rem 0.6rem;
          border-radius: 15px;
          font-size: 0.8rem;
          font-weight: 600;
          display: inline-flex;
          align-items: center;
          text-transform: uppercase;
          letter-spacing: 0.3px;
        }

        .status-pending { background: #FFF3CD; color: #856404; }
        .status-confirmed { background: #D1ECF1; color: #0C5460; }
        .status-processing { background: #D4EDDA; color: #155724; }
        .status-shipped { background: #CCE5FF; color: #004085; }
        .status-delivered { background: #D4EDDA; color: #155724; }
        .status-cancelled { background: #F8D7DA; color: #721C24; }
        .status-default { background: #E2E3E5; color: #383D41; }

        .payment-pending { background: #FFF3CD; color: #856404; }
        .payment-completed { background: #D4EDDA; color: #155724; }
        .payment-failed { background: #F8D7DA; color: #721C24; }
        .payment-refunded { background: #D1ECF1; color: #0C5460; }
        .payment-default { background: #E2E3E5; color: #383D41; }

        .order-details {
          padding: 0;
          background: #FAF9F6;
          border-top: 2px solid #FFD700;
        }

        .details-content {
          padding: 1.5rem;
        }

        .details-section {
          margin-bottom: 1.5rem;
        }

        .section-title {
          color: #005B96;
          font-weight: 600;
          font-size: 1rem;
          margin-bottom: 0.8rem;
          display: flex;
          align-items: center;
          gap: 0.4rem;
        }

        .items-table {
          background: white;
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 3px 12px rgba(0, 0, 0, 0.05);
        }

        .items-table table {
          margin: 0;
        }

        .items-table thead {
          background: linear-gradient(135deg, #F5F5DC 0%, #E6E6DC 100%);
        }

        .items-table th {
          color: #005B96;
          font-weight: 600;
          border: none;
          padding: 0.8rem;
          font-size: 0.9rem;
        }

        .items-table td {
          border: none;
          padding: 0.8rem;
          vertical-align: middle;
          font-size: 0.9rem;
        }

        .item-info {
          display: flex;
          align-items: center;
          gap: 0.8rem;
        }

        .item-image {
          width: 50px;
          height: 50px;
          border-radius: 10px;
          object-fit: cover;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }

        .item-name {
          font-weight: 600;
          color: #005B96;
          margin-bottom: 0.2rem;
          font-size: 0.95rem;
        }

        .item-description {
          color: #7B3F00;
          font-size: 0.85rem;
        }

        .info-cards {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 1.2rem;
          margin-bottom: 1.5rem;
        }

        .info-card {
          background: white;
          border-radius: 12px;
          padding: 1.2rem;
          box-shadow: 0 3px 12px rgba(0, 0, 0, 0.05);
          border-left: 3px solid #FFD700;
        }

        .info-card h6 {
          color: #005B96;
          font-weight: 600;
          margin-bottom: 0.8rem;
          font-size: 0.95rem;
          display: flex;
          align-items: center;
          gap: 0.4rem;
        }

        .info-card p {
          margin-bottom: 0.4rem;
          color: #7B3F00;
          font-size: 0.9rem;
        }

        .info-card strong {
          color: #005B96;
        }

        .summary-timeline-wrapper {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1.2rem;
        }

        .order-summary-card, .timeline-card {
          background: white;
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 3px 12px rgba(0, 0, 0, 0.05);
        }

        .card-header {
          background: linear-gradient(135deg, #005B96 0%, #3A6B35 100%);
          color: white;
          padding: 0.8rem 1.2rem;
          font-weight: 600;
          font-size: 0.95rem;
          border: none;
        }

        .card-body {
          padding: 1.2rem;
        }

        .summary-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0.4rem 0;
          border-bottom: 1px solid #F5F5DC;
          font-size: 0.9rem;
        }

        .summary-row:last-child {
          border-bottom: none;
          padding-top: 0.8rem;
          border-top: 2px solid #FFD700;
          font-weight: 700;
          font-size: 1rem;
          color: #005B96;
        }

        .timeline {
          position: relative;
          padding-left: 25px;
        }

        .timeline-item {
          position: relative;
          margin-bottom: 1.2rem;
          padding-left: 15px;
        }

        .timeline-marker {
          position: absolute;
          left: -30px;
          top: 4px;
          width: 12px;
          height: 12px;
          border-radius: 50%;
          border: 2px solid white;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
        }

        .timeline-marker.bg-primary { background: #005B96; }
        .timeline-marker.bg-success { background: #3A6B35; }
        .timeline-marker.bg-info { background: #17a2b8; }
        .timeline-marker.bg-secondary { background: #6c757d; }

        .timeline-content h6 {
          color: #005B96;
          font-weight: 600;
          margin-bottom: 0.2rem;
          font-size: 0.95rem;
        }

        .timeline-content small {
          color: #7B3F00;
          font-size: 0.85rem;
        }

        .timeline-item:not(:last-child):after {
          content: '';
          position: absolute;
          left: -25px;
          top: 16px;
          bottom: -20px;
          width: 2px;
          background: linear-gradient(to bottom, #FFD700, #F5F5DC);
        }

        .action-buttons {
          display: flex;
          flex-wrap: wrap;
          gap: 0.8rem;
          padding-top: 1.5rem;
          border-top: 2px solid #F5F5DC;
        }

        .action-button {
          border-radius: 10px;
          padding: 0.6rem 1.2rem;
          font-weight: 600;
          font-size: 0.9rem;
          transition: all 0.3s ease;
          border: 2px solid;
          display: flex;
          align-items: center;
          gap: 0.4rem;
        }

        .action-button-primary {
          background: linear-gradient(135deg, #005B96 0%, #3A6B35 100%);
          border-color: #005B96;
          color: white;
        }

        .action-button-primary:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0, 91, 150, 0.25);
          color: white;
        }

        .action-button-secondary {
          background: white;
          border-color: #7B3F00;
          color: #7B3F00;
        }

        .action-button-secondary:hover {
          background: #7B3F00;
          color: white;
          transform: translateY(-2px);
        }

        .action-button-success {
          background: linear-gradient(135deg, #FFD700 0%, #FF8C00 100%);
          border-color: #FFD700;
          color: #7B3F00;
        }

        .action-button-success:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(255, 215, 0, 0.25);
          color: #7B3F00;
        }

        .action-button-warning {
          background: linear-gradient(135deg, #FF8C00 0%, #FF4500 100%);
          border-color: #FF8C00;
          color: white;
        }

        .action-button-warning:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(255, 140, 0, 0.25);
          color: white;
        }

       .payment-modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1050;
  padding: 1rem;
  overflow-y: auto; /* ensures whole modal scrolls if too tall */
}

      .payment-modal-content {
  background: white;
  border-radius: 15px;
  width: 100%;
  max-width: 500px;
  max-height: 90vh;   /* keep modal within screen */
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

        .payment-modal-header {
          background: linear-gradient(135deg, #005B96 0%, #3A6B35 100%);
          color: white;
          padding: 1.2rem;
          text-align: center;
          position: relative;
        }

        .payment-modal-close {
          position: absolute;
          right: 1rem;
          top: 1rem;
          background: none;
          border: none;
          color: white;
          font-size: 1.5rem;
          cursor: pointer;
        }

       .payment-modal-body {
  padding: 1.5rem;
  overflow-y: auto;   /* scrollable only inside body */
  flex: 1;            /* take remaining space */
}
        .form-group {
          margin-bottom: 1rem;
        }

        .form-label {
          color: #005B96;
          font-weight: 600;
          margin-bottom: 0.5rem;
          display: block;
        }

        .form-input {
          width: 100%;
          padding: 0.7rem;
          border: 1px solid #F5F5DC;
          border-radius: 8px;
          background: #FAF9F6;
          color: #7B3F00;
          font-size: 0.9rem;
        }

        .form-input:focus {
          outline: none;
          border-color: #005B96;
          box-shadow: 0 0 0 2px rgba(0, 91, 150, 0.2);
        }

        .payment-modal-footer {
          padding: 1rem 1.5rem;
          background: #FAF9F6;
          display: flex;
          justify-content: flex-end;
          gap: 0.8rem;
        }

        .bank-instructions {
          background: #F5F5DC;
          border-radius: 10px;
          padding: 1rem;
          margin-bottom: 1.5rem;
          border-left: 4px solid #005B96;
        }

        .bank-instructions h6 {
          color: #005B96;
          margin-bottom: 0.5rem;
          font-size: 1rem;
        }

        .bank-instructions p {
          margin-bottom: 0.5rem;
          color: #7B3F00;
          font-size: 0.9rem;
        }

        .expand-icon {
          transition: transform 0.3s ease;
        }

        .expanded .expand-icon {
          transform: rotate(180deg);
        }

        @media (max-width: 768px) {
          .orders-title {
            font-size: 1.5rem;
          }
          
          .order-header-content {
            flex-direction: column;
            gap: 0.8rem;
            align-items: flex-start;
          }
          
          .order-badges {
            align-self: stretch;
            justify-content: space-between;
          }
          
          .summary-timeline-wrapper {
            grid-template-columns: 1fr;
          }
          
          .info-cards {
            grid-template-columns: 1fr;
          }
          
          .action-buttons {
            flex-direction: column;
          }
          
          .action-button {
            text-align: center;
            justify-content: center;
          }

          .payment-modal-footer {
            flex-direction: column;
          }
        }
      `}</style>

      <div className="orders-container">
        <div className="container">
          <div className="orders-header">
            <h1 className="orders-title">My Orders</h1>
            <p className="orders-subtitle">Track and manage your order history</p>
          </div>

          <div className="orders-actions">
            <h2 className="mb-0" style={{ color: '#005B96', fontWeight: '600', fontSize: '1.1rem' }}>
              Order History ({orders.length} orders)
            </h2>
            <button className="btn refresh-button" onClick={fetchOrders}>
              <i className="fas fa-sync-alt me-1"></i>
              Refresh
            </button>
          </div>

          <div className="orders-list">
            {orders.map((order, index) => (
              <div key={order._id} className={`order-card ${expandedOrder === order._id ? 'expanded' : ''}`}>
                <div
                  className="order-header"
                  onClick={() => toggleOrder(order._id)}
                >
                  <div className="order-header-content">
                    <div className="order-info">
                      <div className="order-number">Order #{order.orderNumber}</div>
                      <div className="order-date">{formatDate(order.createdAt)}</div>
                    </div>
                    <div className="order-badges">
                      {getStatusBadge(order.status)}
                      {getPaymentBadge(order.payment.status)}
                      <div className="order-total">£{order.total.toFixed(2)}</div>
                      <i className={`fas fa-chevron-down expand-icon`} style={{ color: '#FFD700' }}></i>
                    </div>
                  </div>
                </div>
                
                {expandedOrder === order._id && (
                  <div className="order-details">
                    <div className="details-content">
                      <div className="details-section">
                        <h5 className="section-title">
                          <i className="fas fa-box"></i>
                          Order Items
                        </h5>
                        <div className="items-table">
                          <table className="table mb-0">
                            <thead>
                              <tr>
                                <th>Product</th>
                                <th>Quantity</th>
                                <th>Price</th>
                                <th>Total</th>
                              </tr>
                            </thead>
                            <tbody>
                              {order.items.map((item, itemIndex) => (
                                <tr key={itemIndex}>
                                  <td>
                                    <div className="item-info">
                                      <img
                                        src={
                                          item.productId && item.productId.image
                                            ? `${baseURL}${item.productId.image.replace(/\\/g, '/')}`
                                            : '/placeholder-image.jpg'
                                        }
                                        alt={item.name || (item.productId && item.productId.name) || 'Product'}
                                        className="item-image"
                                      />
                                      <div>
                                        <div className="item-name">{item.name}</div>
                                        {item.description && (
                                          <div className="item-description">{item.description}</div>
                                        )}
                                      </div>
                                    </div>
                                  </td>
                                  <td>{item.quantity}</td>
                                  <td>£{item.price.toFixed(2)}</td>
                                  <td><strong>£{item.total.toFixed(2)}</strong></td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      <div className="info-cards">
                        <div className="info-card">
                          <h6>
                            <i className="fas fa-truck"></i>
                            Delivery Address
                          </h6>
                          <p><strong>{order.delivery.firstName} {order.delivery.lastName}</strong></p>
                          <p>{order.delivery.email}</p>
                          <p>{order.delivery.phone}</p>
                          <p>{formatAddress(order.delivery)}</p>
                          {order.delivery.deliveryInstructions && (
                            <div style={{ marginTop: '0.8rem', padding: '0.6rem', background: '#F5F5DC', borderRadius: '6px', fontSize: '0.85rem' }}>
                              <strong>Instructions:</strong> {order.delivery.deliveryInstructions}
                            </div>
                          )}
                        </div>
                        
                        <div className="info-card">
                          <h6>
                            <i className="fas fa-credit-card"></i>
                            Payment Information
                          </h6>
                          <p><strong>Method:</strong> {order.payment.method.replace(/_/g, ' ').toUpperCase()}</p>
                          <p><strong>Status:</strong> {getPaymentBadge(order.payment.status)}</p>
                          {order.payment.transactionId && (
                            <p><strong>Transaction ID:</strong> {order.payment.transactionId}</p>
                          )}
                          <p><strong>Amount:</strong> £{order.payment.amount.toFixed(2)}</p>
                          
                          {order.payment.method === 'bank_transfer' && order.payment.status === 'pending' && (
                            <button 
                              className="btn action-button action-button-warning mt-2"
                              onClick={() => openPaymentModal(order)}
                            >
                              <i className="fas fa-money-check-alt"></i>
                              I've Made Payment
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="summary-timeline-wrapper">
                        <div className="order-summary-card">
                          <div className="card-header">
                            <i className="fas fa-receipt me-1"></i>
                            Order Summary
                          </div>
                          <div className="card-body">
                            <div className="summary-row">
                              <span>Subtotal</span>
                              <span>£{order.subtotal.toFixed(2)}</span>
                            </div>
                            <div className="summary-row">
                              <span>Tax</span>
                              <span>£{order.tax.toFixed(2)}</span>
                            </div>
                            <div className="summary-row">
                              <span>Shipping</span>
                              <span>£{order.shippingCost.toFixed(2)}</span>
                            </div>
                            <div className="summary-row">
                              <span>Total</span>
                              <span>£{order.total.toFixed(2)}</span>
                            </div>
                            
                            {order.notes && (
                              <div style={{ marginTop: '1.2rem', padding: '0.8rem', background: '#FAF9F6', borderRadius: '8px', fontSize: '0.9rem' }}>
                                <h6 style={{ color: '#005B96', marginBottom: '0.4rem', fontSize: '0.95rem' }}>Order Notes</h6>
                                <p style={{ color: '#7B3F00', margin: '0' }}>{order.notes}</p>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="timeline-card">
                          <div className="card-header">
                            <i className="fas fa-history me-1"></i>
                            Order Timeline
                          </div>
                          <div className="card-body">
                            <div className="timeline">
                              <div className="timeline-item">
                                <div className="timeline-marker bg-primary"></div>
                                <div className="timeline-content">
                                  <h6>Order Placed</h6>
                                  <small>{formatDate(order.createdAt)}</small>
                                </div>
                              </div>
                              
                              {order.status !== 'pending' && (
                                <div className="timeline-item">
                                  <div className="timeline-marker bg-success"></div>
                                  <div className="timeline-content">
                                    <h6>Order Confirmed</h6>
                                    <small>{
                                      order.updatedAt > order.createdAt ? 
                                      formatDate(order.updatedAt) : 'Pending'
                                    }</small>
                                  </div>
                                </div>
                              )}
                              
                              {order.status === 'shipped' || order.status === 'delivered' ? (
                                <div className="timeline-item">
                                  <div className="timeline-marker bg-info"></div>
                                  <div className="timeline-content">
                                    <h6>Shipped</h6>
                                    <small>{
                                      order.status === 'shipped' ? 'In transit' : 'Delivered'
                                    }</small>
                                  </div>
                                </div>
                              ) : (
                                <div className="timeline-item">
                                  <div className="timeline-marker bg-secondary"></div>
                                  <div className="timeline-content">
                                    <h6>Shipping</h6>
                                    <small>Preparing for shipment</small>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="action-buttons">
                        <button 
                          className="btn action-button action-button-primary"
                          onClick={() => downloadInvoice(order._id, order.orderNumber)}
                        >
                          <i className="fas fa-download"></i>
                          Download Invoice
                        </button>
                        <button 
                          className="btn action-button action-button-secondary"
                          onClick={() => getHelp(order.orderNumber)}
                        >
                          <i className="fas fa-question-circle"></i>
                          Get Help
                        </button>
                        {order.status === 'delivered' && (
                          <button 
                            className="btn action-button action-button-success"
                            onClick={() => rateProducts(order)}
                          >
                            <i className="fas fa-star"></i>
                            Rate Products
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {showPaymentModal && (
        <div className="payment-modal">
          <div className="payment-modal-content">
            <div className="payment-modal-header">
              <h5 className="mb-0">Submit Payment Details</h5>
              <button className="payment-modal-close" onClick={closePaymentModal}>
                &times;
              </button>
            </div>
            <div className="payment-modal-body">
              <div className="bank-instructions">
                <h6>Bank Transfer Instructions</h6>
                <p><strong>Bank Name:</strong> Example Bank</p>
                <p><strong>Account Number:</strong> 1234 5678 9012 3456</p>
                <p><strong>Account Name:</strong> Your Store Name</p>
                <p><strong>Reference:</strong> Order #{selectedOrder?.orderNumber}</p>
              </div>
              
              <div className="form-group">
                <label className="form-label">Bank Name *</label>
                <input
                  type="text"
                  name="bankName"
                  value={paymentDetails.bankName}
                  onChange={handlePaymentDetailsChange}
                  className="form-input"
                  placeholder="Name of your bank"
                  required
                />
              </div>
              
              <div className="form-group">
                <label className="form-label">Your Account Number</label>
                <input
                  type="text"
                  name="accountNumber"
                  value={paymentDetails.accountNumber}
                  onChange={handlePaymentDetailsChange}
                  className="form-input"
                  placeholder="Your bank account number"
                />
              </div>
              
              <div className="form-group">
                <label className="form-label">Transaction ID *</label>
                <input
                  type="text"
                  name="transactionId"
                  value={paymentDetails.transactionId}
                  onChange={handlePaymentDetailsChange}
                  className="form-input"
                  placeholder="Transaction reference from your bank"
                  required
                />
              </div>
              
              <div className="form-group">
                <label className="form-label">Payment Date *</label>
                <input
                  type="date"
                  name="paymentDate"
                  value={paymentDetails.paymentDate}
                  onChange={handlePaymentDetailsChange}
                  className="form-input"
                  required
                />
              </div>
              
              <div className="form-group">
                <label className="form-label">Amount Paid *</label>
                <input
                  type="number"
                  name="amount"
                  value={paymentDetails.amount}
                  onChange={handlePaymentDetailsChange}
                  className="form-input"
                  placeholder="0.00"
                  min="0"
                  step="0.01"
                  required
                />
              </div>
              
              <div className="form-group">
                <label className="form-label">Payment Reference</label>
                <input
                  type="text"
                  name="reference"
                  value={paymentDetails.reference}
                  onChange={handlePaymentDetailsChange}
                  className="form-input"
                  placeholder="Additional reference information"
                />
              </div>
            </div>
            <div className="payment-modal-footer">
              <button 
                className="btn action-button action-button-secondary"
                onClick={closePaymentModal}
                disabled={updatingPayment}
              >
                Cancel
              </button>
              <button 
                className="btn action-button action-button-primary"
                onClick={submitPaymentProof}
                disabled={updatingPayment}
              >
                {updatingPayment ? (
                  <>
                    <i className="fas fa-spinner fa-spin"></i>
                    Updating...
                  </>
                ) : (
                  <>
                    <i className="fas fa-check-circle"></i>
                    Submit Payment
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default OrderHistory;
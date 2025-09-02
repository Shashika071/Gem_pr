import React, { useEffect, useState } from 'react';

import { api } from '../../../utils/api';

const OrderManagement = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterPayment, setFilterPayment] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [statusUpdate, setStatusUpdate] = useState('');
  const [detailModal, setDetailModal] = useState(false);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/orders');
      
      if (response.data.success) {
        setOrders(response.data.data);
      } else {
        setError('Failed to fetch orders');
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
      setError('Error loading orders. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      const response = await api.put(`/admin/orders/${orderId}/status`, {
        status: newStatus
      });
      
      if (response.data.success) {
        setOrders(orders.map(order => 
          order._id === orderId ? { ...order, status: newStatus } : order
        ));
        setShowModal(false);
        setSelectedOrder(null);
        alert('Order status updated successfully!');
      } else {
        alert('Failed to update order status');
      }
    } catch (error) {
      console.error('Error updating order status:', error);
      alert('Error updating order status');
    }
  };

  const handleStatusChange = (order) => {
    setSelectedOrder(order);
    setStatusUpdate(order.status);
    setShowModal(true);
  };

  const viewOrderDetails = (order) => {
    setSelectedOrder(order);
    setDetailModal(true);
  };

  const closeDetailModal = () => {
    setDetailModal(false);
    setSelectedOrder(null);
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

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'GBP'
    }).format(amount);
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

  // Filter orders
  const filteredOrders = orders.filter(order => {
    const matchesSearch = order.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         order.delivery?.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         order.delivery?.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         order.delivery?.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         order.customerId?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         order.customerId?.email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = !filterStatus || order.status === filterStatus;
    const matchesPayment = !filterPayment || order.payment?.status === filterPayment;
    return matchesSearch && matchesStatus && matchesPayment;
  });

  // Get unique statuses and payment statuses for filters
  const uniqueStatuses = [...new Set(orders.map(order => order.status))];
  const uniquePaymentStatuses = [...new Set(orders.map(order => order.payment?.status))];

  // Statistics
  const stats = {
    total: orders.length,
    pending: orders.filter(o => o.status === 'pending').length,
    confirmed: orders.filter(o => o.status === 'confirmed').length,
    delivered: orders.filter(o => o.status === 'delivered').length,
    revenue: orders.filter(o => o.payment?.status === 'completed').reduce((sum, o) => sum + o.total, 0)
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border" style={{ color: '#005B96' }}>
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-3 text-muted">Loading orders...</p>
      </div>
    );
  }

  return (
    <div className="admin-dashboard" style={{ backgroundColor: '#FAF9F6', minHeight: '100vh' }}>
      <div className="container-fluid px-4 py-3">
        {/* Header */}
        <div className="dashboard-header mb-4">
          <div className="row align-items-center">
            <div className="col-md-6">
              <h4 className="mb-1" style={{ color: '#005B96', fontWeight: '600' }}>
                Order Management
              </h4>
              <p className="text-muted mb-0">Manage customer orders and track deliveries</p>
            </div>
            <div className="col-md-6 text-end">
              <span className="badge px-3 py-2" style={{ 
                backgroundColor: '#005B96', 
                color: 'white',
                borderRadius: '6px',
                fontSize: '12px'
              }}>
                {new Date().toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </span>
            </div>
          </div>
        </div>

        {/* Statistics Cards Row */}
        <div className="row g-3 mb-4">
          <div className="col-6 col-md-3">
            <div className="card border-0 shadow-sm h-100" style={{ 
              backgroundColor: 'white',
              borderRadius: '8px',
              borderLeft: '4px solid #005B96'
            }}>
              <div className="card-body p-3">
                <div className="d-flex align-items-center justify-content-between">
                  <div>
                    <h6 className="text-muted mb-1" style={{ fontSize: '12px' }}>Total Orders</h6>
                    <h4 className="mb-0" style={{ color: '#005B96', fontWeight: '600' }}>{stats.total}</h4>
                  </div>
                  <i className="fas fa-shopping-cart" style={{ fontSize: '24px', color: '#005B96' }}></i>
                </div>
              </div>
            </div>
          </div>

          <div className="col-6 col-md-3">
            <div className="card border-0 shadow-sm h-100" style={{ 
              backgroundColor: 'white',
              borderRadius: '8px',
              borderLeft: '4px solid #FFD700'
            }}>
              <div className="card-body p-3">
                <div className="d-flex align-items-center justify-content-between">
                  <div>
                    <h6 className="text-muted mb-1" style={{ fontSize: '12px' }}>Pending Orders</h6>
                    <h4 className="mb-0" style={{ color: '#7B3F00', fontWeight: '600' }}>{stats.pending}</h4>
                  </div>
                  <i className="fas fa-clock" style={{ fontSize: '24px', color: '#FFD700' }}></i>
                </div>
              </div>
            </div>
          </div>

          <div className="col-6 col-md-3">
            <div className="card border-0 shadow-sm h-100" style={{ 
              backgroundColor: 'white',
              borderRadius: '8px',
              borderLeft: '4px solid #28a745'
            }}>
              <div className="card-body p-3">
                <div className="d-flex align-items-center justify-content-between">
                  <div>
                    <h6 className="text-muted mb-1" style={{ fontSize: '12px' }}>Confirmed Orders</h6>
                    <h4 className="mb-0" style={{ color: '#28a745', fontWeight: '600' }}>{stats.confirmed}</h4>
                  </div>
                  <i className="fas fa-check-circle" style={{ fontSize: '24px', color: '#28a745' }}></i>
                </div>
              </div>
            </div>
          </div>

          <div className="col-6 col-md-3">
            <div className="card border-0 shadow-sm h-100" style={{ 
              backgroundColor: 'white',
              borderRadius: '8px',
              borderLeft: '4px solid #3A6B35'
            }}>
              <div className="card-body p-3">
                <div className="d-flex align-items-center justify-content-between">
                  <div>
                    <h6 className="text-muted mb-1" style={{ fontSize: '12px' }}>Total Revenue</h6>
                    <h4 className="mb-0" style={{ color: '#3A6B35', fontWeight: '600' }}>
                      {formatCurrency(stats.revenue)}
                    </h4>
                  </div>
                  <i className="fas fa-dollar-sign" style={{ fontSize: '24px', color: '#3A6B35' }}></i>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="card border-0 shadow-sm mb-4" style={{ 
          backgroundColor: 'white',
          borderRadius: '8px'
        }}>
          <div className="card-body p-3">
            <div className="row g-3 align-items-center">
              <div className="col-md-4">
                <div className="input-group">
                  <span className="input-group-text border-0" style={{ backgroundColor: '#F5F5DC' }}>
                    <i className="fas fa-search" style={{ color: '#7B3F00' }}></i>
                  </span>
                  <input
                    type="text"
                    className="form-control border-0"
                    placeholder="Search orders by order number, customer name, or email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{ backgroundColor: '#F5F5DC', fontSize: '14px' }}
                  />
                </div>
              </div>
              
              <div className="col-md-3">
                <select
                  className="form-select border-0"
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  style={{ backgroundColor: '#F5F5DC', fontSize: '14px' }}
                >
                  <option value="">All Status</option>
                  {uniqueStatuses.map(status => (
                    <option key={status} value={status}>
                      {status.charAt(0).toUpperCase() + status.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-3">
                <select
                  className="form-select border-0"
                  value={filterPayment}
                  onChange={(e) => setFilterPayment(e.target.value)}
                  style={{ backgroundColor: '#F5F5DC', fontSize: '14px' }}
                >
                  <option value="">All Payments</option>
                  {uniquePaymentStatuses.map(status => (
                    <option key={status} value={status}>
                      {status.charAt(0).toUpperCase() + status.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-2 text-end">
                <span className="text-muted" style={{ fontSize: '14px' }}>
                  {filteredOrders.length} of {orders.length} orders
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="alert border-0 mb-4" style={{ 
            backgroundColor: '#dc3545', 
            color: 'white',
            borderRadius: '6px'
          }}>
            <i className="fas fa-exclamation-circle me-2"></i>
            {error}
            <button
              type="button"
              className="btn-close float-end"
              onClick={() => setError(null)}
            ></button>
          </div>
        )}

        {/* Orders Table */}
        <div className="card border-0 shadow-sm" style={{ 
          backgroundColor: 'white',
          borderRadius: '8px'
        }}>
          <div className="card-body p-0">
            {filteredOrders.length === 0 ? (
              <div className="text-center py-5">
                <i className="fas fa-shopping-cart" style={{ fontSize: '48px', color: '#F5F5DC' }}></i>
                <p className="mt-3 text-muted">
                  {searchTerm || filterStatus || filterPayment 
                    ? 'No orders match your search criteria'
                    : 'No orders found.'
                  }
                </p>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead style={{ backgroundColor: '#F5F5DC' }}>
                    <tr>
                      <th className="border-0 py-3 px-4" style={{ color: '#7B3F00', fontWeight: '600', fontSize: '13px' }}>
                        ORDER #
                      </th>
                      <th className="border-0 py-3" style={{ color: '#7B3F00', fontWeight: '600', fontSize: '13px' }}>
                        CUSTOMER
                      </th>
                      <th className="border-0 py-3" style={{ color: '#7B3F00', fontWeight: '600', fontSize: '13px' }}>
                        DATE
                      </th>
                      <th className="border-0 py-3" style={{ color: '#7B3F00', fontWeight: '600', fontSize: '13px' }}>
                        AMOUNT
                      </th>
                      <th className="border-0 py-3" style={{ color: '#7B3F00', fontWeight: '600', fontSize: '13px' }}>
                        STATUS
                      </th>
                      <th className="border-0 py-3" style={{ color: '#7B3F00', fontWeight: '600', fontSize: '13px' }}>
                        PAYMENT
                      </th>
                      <th className="border-0 py-3" style={{ color: '#7B3F00', fontWeight: '600', fontSize: '13px' }}>
                        ACTIONS
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.map(order => (
                      <tr key={order._id} className="border-bottom">
                        <td className="px-4 py-3">
                          <strong style={{ color: '#005B96', fontSize: '14px' }}>
                            {order.orderNumber}
                          </strong>
                        </td>
                        <td className="py-3">
                          <div>
                            <h6 className="mb-0" style={{ color: '#005B96', fontWeight: '600', fontSize: '14px' }}>
                              {order.customerId?.name || `${order.delivery?.firstName} ${order.delivery?.lastName}`}
                            </h6>
                            <small className="text-muted">
                              {order.customerId?.email || order.delivery?.email}
                            </small>
                          </div>
                        </td>
                        <td className="py-3" style={{ color: '#7B3F00', fontSize: '14px' }}>
                          {formatDate(order.createdAt)}
                        </td>
                        <td className="py-3" style={{ color: '#3A6B35', fontWeight: '600', fontSize: '14px' }}>
                          {formatCurrency(order.total)}
                        </td>
                        <td className="py-3">
                          {getStatusBadge(order.status)}
                        </td>
                        <td className="py-3">
                          {getPaymentBadge(order.payment?.status)}
                        </td>
                        <td className="py-3">
                          <div className="d-flex gap-2">
                            <button
                              className="btn btn-sm"
                              onClick={() => handleStatusChange(order)}
                              style={{ 
                                backgroundColor: '#005B96', 
                                color: 'white',
                                fontSize: '12px',
                                padding: '0.25rem 0.5rem'
                              }}
                              title="Update Status"
                            >
                              <i className="fas fa-edit me-1"></i>
                              Status
                            </button>
                            <button
                              className="btn btn-sm"
                              onClick={() => viewOrderDetails(order)}
                              style={{ 
                                backgroundColor: '#3A6B35', 
                                color: 'white',
                                fontSize: '12px',
                                padding: '0.25rem 0.5rem'
                              }}
                              title="View Details"
                            >
                              <i className="fas fa-eye me-1"></i>
                              View
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Status Update Modal */}
        {showModal && selectedOrder && (
          <div className="modal fade show" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }}>
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content" style={{ borderRadius: '8px' }}>
                <div className="modal-header" style={{ backgroundColor: '#005B96', color: 'white' }}>
                  <h5 className="modal-title">Update Order Status</h5>
                  <button
                    type="button"
                    className="btn-close"
                    onClick={() => setShowModal(false)}
                  ></button>
                </div>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label">Order Number</label>
                    <p className="form-control-plaintext">{selectedOrder.orderNumber}</p>
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Customer</label>
                    <p className="form-control-plaintext">
                      {selectedOrder.customerId?.name || `${selectedOrder.delivery?.firstName} ${selectedOrder.delivery?.lastName}`}
                    </p>
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Current Status</label>
                    <div>{getStatusBadge(selectedOrder.status)}</div>
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Update Status</label>
                    <select
                      className="form-select"
                      value={statusUpdate}
                      onChange={(e) => setStatusUpdate(e.target.value)}
                    >
                      <option value={selectedOrder.status}>
                        Current: {selectedOrder.status}
                      </option>
                      {['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled']
                        .filter(status => status !== selectedOrder.status)
                        .map(status => (
                          <option key={status} value={status}>
                            {status.charAt(0).toUpperCase() + status.slice(1)}
                          </option>
                        ))}
                    </select>
                  </div>
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setShowModal(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => updateOrderStatus(selectedOrder._id, statusUpdate)}
                    disabled={statusUpdate === selectedOrder.status}
                  >
                    Update Status
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Order Details Modal */}
        {detailModal && selectedOrder && (
          <div className="modal fade show" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }}>
            <div className="modal-dialog modal-dialog-centered modal-lg">
              <div className="modal-content" style={{ borderRadius: '8px' }}>
                <div className="modal-header" style={{ backgroundColor: '#005B96', color: 'white' }}>
                  <h5 className="modal-title">Order Details - {selectedOrder.orderNumber}</h5>
                  <button
                    type="button"
                    className="btn-close"
                    onClick={closeDetailModal}
                  ></button>
                </div>
                <div className="modal-body">
                  <div className="row">
                    <div className="col-md-6">
                      <h6 className="mb-3" style={{ color: '#7B3F00' }}>Order Information</h6>
                      <div className="mb-2">
                        <strong>Order Number:</strong> {selectedOrder.orderNumber}
                      </div>
                      <div className="mb-2">
                        <strong>Order Date:</strong> {formatDate(selectedOrder.createdAt)}
                      </div>
                      <div className="mb-2">
                        <strong>Status:</strong> {getStatusBadge(selectedOrder.status)}
                      </div>
                      <div className="mb-2">
                        <strong>Payment Status:</strong> {getPaymentBadge(selectedOrder.payment?.status)}
                      </div>
                      <div className="mb-2">
                        <strong>Payment Method:</strong> {selectedOrder.payment?.method?.replace(/_/g, ' ').toUpperCase()}
                      </div>
                      {selectedOrder.payment?.transactionId && (
                        <div className="mb-2">
                          <strong>Transaction ID:</strong> {selectedOrder.payment.transactionId}
                        </div>
                      )}
                    </div>
                    
                    <div className="col-md-6">
                      <h6 className="mb-3" style={{ color: '#7B3F00' }}>Customer Information</h6>
                      <div className="mb-2">
                        <strong>Name:</strong> {selectedOrder.customerId?.name || `${selectedOrder.delivery?.firstName} ${selectedOrder.delivery?.lastName}`}
                      </div>
                      <div className="mb-2">
                        <strong>Email:</strong> {selectedOrder.customerId?.email || selectedOrder.delivery?.email}
                      </div>
                      <div className="mb-2">
                        <strong>Phone:</strong> {selectedOrder.delivery?.phone}
                      </div>
                    </div>
                  </div>
                  
                  <hr />
                  
                  <div className="row">
                    <div className="col-md-6">
                      <h6 className="mb-3" style={{ color: '#7B3F00' }}>Delivery Address</h6>
                      <div className="mb-2">
                        {selectedOrder.delivery?.firstName} {selectedOrder.delivery?.lastName}
                      </div>
                      <div className="mb-2">
                        {selectedOrder.delivery?.address}
                      </div>
                      <div className="mb-2">
                        {selectedOrder.delivery?.city}, {selectedOrder.delivery?.postalCode}
                      </div>
                      <div className="mb-2">
                        {selectedOrder.delivery?.country}
                      </div>
                      {selectedOrder.delivery?.deliveryInstructions && (
                        <div className="mb-2">
                          <strong>Delivery Instructions:</strong> {selectedOrder.delivery.deliveryInstructions}
                        </div>
                      )}
                    </div>
                    
                    <div className="col-md-6">
                      <h6 className="mb-3" style={{ color: '#7B3F00' }}>Order Summary</h6>
                      <div className="d-flex justify-content-between mb-1">
                        <span>Subtotal:</span>
                        <span>{formatCurrency(selectedOrder.subtotal)}</span>
                      </div>
                      <div className="d-flex justify-content-between mb-1">
                        <span>Tax:</span>
                        <span>{formatCurrency(selectedOrder.tax)}</span>
                      </div>
                      <div className="d-flex justify-content-between mb-1">
                        <span>Shipping:</span>
                        <span>{formatCurrency(selectedOrder.shippingCost)}</span>
                      </div>
                      <hr />
                      <div className="d-flex justify-content-between mb-1 fw-bold">
                        <span>Total:</span>
                        <span>{formatCurrency(selectedOrder.total)}</span>
                      </div>
                    </div>
                  </div>
                  
                  <hr />
                  
                  <h6 className="mb-3" style={{ color: '#7B3F00' }}>Order Items</h6>
                  <div className="table-responsive">
                    <table className="table table-sm">
                      <thead>
                        <tr>
                          <th>Product</th>
                          <th>Quantity</th>
                          <th>Price</th>
                          <th>Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedOrder.items.map((item, index) => (
                          <tr key={index}>
                            <td>{item.name}</td>
                            <td>{item.quantity}</td>
                            <td>{formatCurrency(item.price)}</td>
                            <td>{formatCurrency(item.total)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  
                  {selectedOrder.notes && (
                    <>
                      <hr />
                      <h6 className="mb-2" style={{ color: '#7B3F00' }}>Order Notes</h6>
                      <p>{selectedOrder.notes}</p>
                    </>
                  )}
                </div>
                <div className="modal-footer">
                  <button
                                    style={{ backgroundColor: 'transparent', color: '#7B3F00', border: '1px solid #7B3F00', borderRadius: '6px', fontWeight: '500', fontSize: '14px' }} 

                    type="button"
                    className="btn btn-secondary"
                    onClick={closeDetailModal}
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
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
        .payment-failed { background: #F8D7DA; color: '#721C24'; }
        .payment-refunded { background: #D1ECF1; color: '#0C5460'; }
        .payment-default { background: #E2E3E5; color: '#383D41'; }
      `}</style>
    </div>
  );
};

export default OrderManagement;
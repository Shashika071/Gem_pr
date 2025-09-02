import React, { useEffect, useState } from 'react';

import { api } from '../../../utils/api';

const AdminContactMessages = () => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all'); // 'all', 'new', 'read', 'replied'
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMessage, setSelectedMessage] = useState(null); // For modal
  const [showModal, setShowModal] = useState(false); // For modal

  useEffect(() => {
    fetchMessages();
  }, [filter]);

  const fetchMessages = async () => {
    try {
      setLoading(true);
      setError(null);
      const url = filter === 'all' ? '/contacts' : `/contacts?status=${filter}`;
      const response = await api.get(url);
      
      if (response.data.success) {
        setMessages(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching messages:', error);
      setError('Error fetching messages');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, newStatus) => {
    try {
      const response = await api.put(`/contacts/${id}`, { status: newStatus });
      
      if (response.data.success) {
        // Update the local state
        setMessages(messages.map(msg => 
          msg._id === id ? { ...msg, status: newStatus } : msg
        ));
      }
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Error updating status');
    }
  };

  const deleteMessage = async (id) => {
    if (!window.confirm('Are you sure you want to delete this message?')) {
      return;
    }
    
    try {
      const response = await api.delete(`/contacts/${id}`);
      
      if (response.data.success) {
        // Remove from local state
        setMessages(messages.filter(msg => msg._id !== id));
        alert('Message deleted successfully');
      }
    } catch (error) {
      console.error('Error deleting message:', error);
      alert('Error deleting message');
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  const getStatusBadge = (status) => {
    const statusColors = {
      new: { backgroundColor: '#FFD700', color: '#7B3F00' },
      read: { backgroundColor: '#005B96', color: 'white' },
      replied: { backgroundColor: '#28a745', color: 'white' }
    };
    
    return (
      <span className="badge px-2 py-1" style={statusColors[status] || { backgroundColor: '#6c757d', color: 'white' }}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  // View full message in modal
  const viewFullMessage = (message) => {
    setSelectedMessage(message);
    setShowModal(true);
  };

  // Close modal
  const closeModal = () => {
    setShowModal(false);
    setSelectedMessage(null);
  };

  // Filter messages by search term
  const filteredMessages = messages.filter(message => {
    return message.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
           message.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
           (message.phone && message.phone.toLowerCase().includes(searchTerm.toLowerCase())) ||
           message.message.toLowerCase().includes(searchTerm.toLowerCase());
  });

  // Statistics
  const stats = {
    total: messages.length,
    new: messages.filter(m => m.status === 'new').length,
    read: messages.filter(m => m.status === 'read').length,
    replied: messages.filter(m => m.status === 'replied').length
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border" style={{ color: '#005B96' }}>
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-3 text-muted">Loading messages...</p>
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
                Contact Messages
              </h4>
              <p className="text-muted mb-0">Manage customer inquiries and messages</p>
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
                    <h6 className="text-muted mb-1" style={{ fontSize: '12px' }}>Total Messages</h6>
                    <h4 className="mb-0" style={{ color: '#005B96', fontWeight: '600' }}>{stats.total}</h4>
                  </div>
                  <i className="bi bi-chat-dots" style={{ fontSize: '24px', color: '#005B96' }}></i>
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
                    <h6 className="text-muted mb-1" style={{ fontSize: '12px' }}>New Messages</h6>
                    <h4 className="mb-0" style={{ color: '#7B3F00', fontWeight: '600' }}>{stats.new}</h4>
                  </div>
                  <i className="bi bi-envelope" style={{ fontSize: '24px', color: '#FFD700' }}></i>
                </div>
              </div>
            </div>
          </div>

          <div className="col-6 col-md-3">
            <div className="card border-0 shadow-sm h-100" style={{ 
              backgroundColor: 'white',
              borderRadius: '8px',
              borderLeft: '4px solid #005B96'
            }}>
              <div className="card-body p-3">
                <div className="d-flex align-items-center justify-content-between">
                  <div>
                    <h6 className="text-muted mb-1" style={{ fontSize: '12px' }}>Read Messages</h6>
                    <h4 className="mb-0" style={{ color: '#005B96', fontWeight: '600' }}>{stats.read}</h4>
                  </div>
                  <i className="bi bi-envelope-open" style={{ fontSize: '24px', color: '#005B96' }}></i>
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
                    <h6 className="text-muted mb-1" style={{ fontSize: '12px' }}>Replied Messages</h6>
                    <h4 className="mb-0" style={{ color: '#28a745', fontWeight: '600' }}>{stats.replied}</h4>
                  </div>
                  <i className="bi bi-reply" style={{ fontSize: '24px', color: '#28a745' }}></i>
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
              <div className="col-md-5">
                <div className="input-group">
                  <span className="input-group-text border-0" style={{ backgroundColor: '#F5F5DC' }}>
                    <i className="bi bi-search" style={{ color: '#7B3F00' }}></i>
                  </span>
                  <input
                    type="text"
                    className="form-control border-0"
                    placeholder="Search messages..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{ backgroundColor: '#F5F5DC', fontSize: '14px' }}
                  />
                </div>
              </div>
              
              <div className="col-md-4">
                <select
                  className="form-select border-0"
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  style={{ backgroundColor: '#F5F5DC', fontSize: '14px' }}
                >
                  <option value="all">All Messages</option>
                  <option value="new">New</option>
                  <option value="read">Read</option>
                  <option value="replied">Replied</option>
                </select>
              </div>

              <div className="col-md-3 text-end">
                <span className="text-muted" style={{ fontSize: '14px' }}>
                  {filteredMessages.length} of {messages.length} messages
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
            <i className="bi bi-exclamation-circle me-2"></i>
            {error}
            <button
              type="button"
              className="btn-close float-end"
              onClick={() => setError(null)}
            ></button>
          </div>
        )}

        {/* Messages Table */}
        <div className="card border-0 shadow-sm" style={{ 
          backgroundColor: 'white',
          borderRadius: '8px'
        }}>
          <div className="card-body p-0">
            {filteredMessages.length === 0 ? (
              <div className="text-center py-5">
                <i className="bi bi-chat-dots" style={{ fontSize: '48px', color: '#F5F5DC' }}></i>
                <p className="mt-3 text-muted">
                  {searchTerm || filter !== 'all' 
                    ? 'No messages match your search criteria'
                    : 'No messages found.'
                  }
                </p>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead style={{ backgroundColor: '#F5F5DC' }}>
                    <tr>
                      <th className="border-0 py-3 px-4" style={{ color: '#7B3F00', fontWeight: '600', fontSize: '13px' }}>
                        FROM
                      </th>
                      <th className="border-0 py-3" style={{ color: '#7B3F00', fontWeight: '600', fontSize: '13px' }}>
                        MESSAGE
                      </th>
                      <th className="border-0 py-3" style={{ color: '#7B3F00', fontWeight: '600', fontSize: '13px' }}>
                        STATUS
                      </th>
                      <th className="border-0 py-3" style={{ color: '#7B3F00', fontWeight: '600', fontSize: '13px' }}>
                        RECEIVED
                      </th>
                      <th className="border-0 py-3 text-center" style={{ color: '#7B3F00', fontWeight: '600', fontSize: '13px' }}>
                        ACTIONS
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredMessages.map(message => (
                      <tr key={message._id} className="border-bottom">
                        <td className="px-4 py-3">
                          <div>
                            <h6 className="mb-1" style={{ color: '#005B96', fontWeight: '600', fontSize: '14px' }}>
                              {message.name}
                            </h6>
                            <div className="text-muted small">{message.email}</div>
                            {message.phone && (
                              <div className="text-muted small">{message.phone}</div>
                            )}
                          </div>
                        </td>
                        <td className="py-3" style={{ color: '#7B3F00', fontSize: '14px', maxWidth: '300px' }}>
                          <div 
                            className="text-truncate" 
                            style={{ maxWidth: '300px', cursor: 'pointer' }} 
                            onClick={() => viewFullMessage(message)}
                            title="Click to view full message"
                          >
                            {message.message}
                          </div>
                          {message.message.length > 100 && (
                            <button 
                              className="btn btn-link p-0 mt-1" 
                              style={{ fontSize: '12px', color: '#005B96' }}
                              onClick={() => viewFullMessage(message)}
                            >
                              View full message
                            </button>
                          )}
                        </td>
                        <td className="py-3">
                          {getStatusBadge(message.status)}
                        </td>
                        <td className="py-3" style={{ color: '#7B3F00', fontSize: '14px' }}>
                          {formatDate(message.createdAt)}
                        </td>
                        <td className="py-3 text-center">
                          <div className="btn-group">
                            {message.status !== 'read' && (
                              <button 
                                className="btn btn-sm btn-outline-primary me-1"
                                onClick={() => updateStatus(message._id, 'read')}
                                title="Mark as Read"
                              >
                                <i className="bi bi-envelope-open"></i>
                              </button>
                            )}
                            {message.status !== 'replied' && (
                              <button 
                                className="btn btn-sm btn-outline-success me-1"
                                onClick={() => updateStatus(message._id, 'replied')}
                                title="Mark as Replied"
                              >
                                <i className="bi bi-reply"></i>
                              </button>
                            )}
                            <button 
                              className="btn btn-sm btn-outline-danger"
                              onClick={() => deleteMessage(message._id)}
                              title="Delete Message"
                            >
                              <i className="bi bi-trash"></i>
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

        {/* Full Message Modal */}
        {showModal && selectedMessage && (
          <div className="modal fade show" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }}>
            <div className="modal-dialog modal-lg modal-dialog-centered">
              <div className="modal-content" style={{ borderRadius: '8px' }}>
                <div className="modal-header" style={{ backgroundColor: '#005B96', borderBottom: '1px solid #dee2e6' }}>
                  <h5 className="modal-title" style={{ color: '#dee2e6', fontWeight: '600' }}>
                    Message from {selectedMessage.name}
                  </h5>
                  <button type="button" className="btn-close" onClick={closeModal}></button>
                </div>
                <div className="modal-body">
                  <div className="mb-3">
                    <strong style={{ color: '#7B3F00' }}>Email:</strong> {selectedMessage.email}
                  </div>
                  {selectedMessage.phone && (
                    <div className="mb-3">
                      <strong style={{ color: '#7B3F00' }}>Phone:</strong> {selectedMessage.phone}
                    </div>
                  )}
                  <div className="mb-3">
                    <strong style={{ color: '#7B3F00' }}>Received:</strong> {formatDate(selectedMessage.createdAt)}
                  </div>
                  <div className="mb-3">
                    <strong style={{ color: '#7B3F00' }}>Status:</strong> {getStatusBadge(selectedMessage.status)}
                  </div>
                  <div>
                    <strong style={{ color: '#7B3F00' }}>Message:</strong>
                    <div className="mt-2 p-3" style={{ 
                      backgroundColor: '#FAF9F6', 
                      borderRadius: '6px',
                      border: '1px solid #dee2e6',
                      maxHeight: '300px',
                      overflowY: 'auto'
                    }}>
                      {selectedMessage.message}
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button
                  style={{ backgroundColor: 'transparent', color: '#7B3F00', border: '1px solid #7B3F00', borderRadius: '6px', fontWeight: '500', fontSize: '14px' }} 
                    type="button" 
                    className="btn btn-secondary" 
                    onClick={closeModal}
                  >
                    Close
                  </button>
                  {selectedMessage.status !== 'replied' && (
                    <button style={{ backgroundColor: '#005B96', color: 'white', border: 'none', borderRadius: '6px', fontWeight: '500', fontSize: '14px' }}
                      type="button" 
                      className="btn btn-success"
                      onClick={() => {
                        updateStatus(selectedMessage._id, 'replied');
                        closeModal();
                      }}
                    >
                      Mark as Replied
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminContactMessages;
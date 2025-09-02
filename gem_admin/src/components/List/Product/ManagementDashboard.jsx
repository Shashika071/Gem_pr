// components/Management/AdminDashboard.js

import React, { useState } from 'react';

import CategoryManagement from './CategoryManagement';
import ProductManagement from './ProductManagement';

const ManagementDashboard = () => {
  const [activeTab, setActiveTab] = useState('products');

  return (
    <div className="admin-dashboard" style={{ backgroundColor: '#FAF9F6', minHeight: '100vh' }}>
      <div className="container-fluid px-4 py-3">
        {/* Header */}
        <div className="dashboard-header mb-4">
          <div className="row align-items-center">
            <div className="col-md-6">
              <h4 className="mb-1" style={{ color: '#005B96', fontWeight: '600' }}>
               Product Management
              </h4>
              <p className="text-muted mb-0">Manage your inventory and categories</p>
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

        {/* Navigation Tabs */}
        <div className="card border-0 shadow-sm mb-4" style={{ 
          backgroundColor: 'white',
          borderRadius: '8px'
        }}>
          <div className="card-body px-4 py-3">
            <ul className="nav nav-pills" role="tablist">
              <li className="nav-item me-2">
                <button
                  className={`nav-link px-4 py-2 ${activeTab === 'products' ? 'active' : ''}`}
                  onClick={() => setActiveTab('products')}
                  style={{
                    backgroundColor: activeTab === 'products' ? '#005B96' : 'transparent',
                    color: activeTab === 'products' ? 'white' : '#7B3F00',
                    border: activeTab === 'products' ? 'none' : '1px solid #F5F5DC',
                    borderRadius: '6px',
                    fontWeight: '500',
                    fontSize: '14px'
                  }}
                >
                  <i className="bi bi-box me-2"></i>
                  Products
                </button>
              </li>
              <li className="nav-item">
                <button
                  className={`nav-link px-4 py-2 ${activeTab === 'categories' ? 'active' : ''}`}
                  onClick={() => setActiveTab('categories')}
                  style={{
                    backgroundColor: activeTab === 'categories' ? '#005B96' : 'transparent',
                    color: activeTab === 'categories' ? 'white' : '#7B3F00',
                    border: activeTab === 'categories' ? 'none' : '1px solid #F5F5DC',
                    borderRadius: '6px',
                    fontWeight: '500',
                    fontSize: '14px'
                  }}
                >
                  <i className="bi bi-tags me-2"></i>
                  Categories
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Tab Content */}
        <div className="tab-content">
          {activeTab === 'products' && <ProductManagement />}
          {activeTab === 'categories' && <CategoryManagement />}
        </div>
      </div>
    </div>
  );
};

export default ManagementDashboard;
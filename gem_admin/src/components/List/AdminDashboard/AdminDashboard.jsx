import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LineElement,
  LinearScale,
  PointElement,
  Title,
  Tooltip,
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import React, { useEffect, useState } from 'react';

import { api } from '../../../utils/api';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const AdminDashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('month');
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchAnalytics();
  }, [timeRange]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/analytics/dashboard?timeRange=${timeRange}`);
      
      console.log("Raw analytics response:", response.data);

      if (response.data.success) {
        setAnalytics(response.data.data);
        console.log("Processed analytics data:", response.data.data);
      }
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  // Calculate total revenue from revenue data
  const calculateTotalRevenue = () => {
    if (!analytics?.revenueData) return 0;
    return analytics.revenueData.reduce((total, item) => total + (item.totalRevenue || 0), 0);
  };

  // Prepare data for charts
  const prepareRevenueChartData = () => {
    if (!analytics?.revenueData || analytics.revenueData.length === 0) {
      return {
        labels: ['No data'],
        datasets: [{
          label: 'Daily Revenue',
          data: [0],
          borderColor: '#005B96',
          backgroundColor: 'rgba(0, 91, 150, 0.1)',
          tension: 0.4,
          fill: true,
        }],
      };
    }

    const labels = analytics.revenueData.map(item => 
      item._id ? `${item._id.month}/${item._id.day}` : 'Date'
    );
    
    const revenue = analytics.revenueData.map(item => item.totalRevenue || 0);

    return {
      labels,
      datasets: [
        {
          label: 'Daily Revenue',
          data: revenue,
          borderColor: '#005B96',
          backgroundColor: 'rgba(0, 91, 150, 0.1)',
          tension: 0.4,
          fill: true,
        },
      ],
    };
  };

  const prepareCategoryChartData = () => {
    if (!analytics?.categorySales || analytics.categorySales.length === 0) {
      return {
        labels: ['No categories'],
        datasets: [{
          label: 'Revenue by Category',
          data: [0],
          backgroundColor: ['#005B96'],
        }],
      };
    }

    const labels = analytics.categorySales.map(item => item.categoryName || 'Unknown');
    const revenue = analytics.categorySales.map(item => item.totalRevenue || 0);

    return {
      labels,
      datasets: [
        {
          label: 'Revenue by Category',
          data: revenue,
          backgroundColor: [
            '#005B96', '#FFD700', '#28a745', '#dc3545', '#6f42c1',
            '#fd7e14', '#20c997', '#e83e8c', '#6c757d', '#0dcaf0'
          ],
        },
      ],
    };
  };

  const prepareOrderStatusData = () => {
    if (!analytics?.orderStatus || analytics.orderStatus.length === 0) {
      return {
        labels: ['No orders'],
        datasets: [{
          label: 'Orders by Status',
          data: [0],
          backgroundColor: ['#6c757d'],
        }],
      };
    }

    const labels = analytics.orderStatus.map(item => item._id || 'Unknown');
    const data = analytics.orderStatus.map(item => item.count || 0);

    return {
      labels,
      datasets: [
        {
          label: 'Orders by Status',
          data: data,
          backgroundColor: [
            '#FFD700', // pending - yellow
            '#005B96', // confirmed - blue
            '#28a745', // completed - green
            '#dc3545', // cancelled - red
            '#6c757d', // other - gray
          ],
        },
      ],
    };
  };

  const prepareCustomerGrowthData = () => {
    if (!analytics?.userGrowth || analytics.userGrowth.length === 0) {
      return {
        labels: ['No data'],
        datasets: [{
          label: 'New Customers',
          data: [0],
          borderColor: '#005B96',
          backgroundColor: 'rgba(0, 91, 150, 0.1)',
          tension: 0.4,
          fill: true,
        }],
      };
    }

    const labels = analytics.userGrowth.map(item => 
      item._id ? `${item._id.month}/${item._id.year}` : 'Period'
    );
    
    const customerCount = analytics.userGrowth.map(item => item.count || 0);

    return {
      labels,
      datasets: [
        {
          label: 'New Customers',
          data: customerCount,
          borderColor: '#005B96',
          backgroundColor: 'rgba(0, 91, 150, 0.1)',
          tension: 0.4,
          fill: true,
        },
      ],
    };
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
    },
    maintainAspectRatio: false,
  };

  if (loading) {
    return (
      <div className="admin-dashboard" style={{ backgroundColor: '#FAF9F6', minHeight: '100vh' }}>
        <div className="container-fluid px-4 py-3">
          <div className="text-center py-5">
            <div className="spinner-border" style={{ color: '#005B96' }}>
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-3 text-muted">Loading dashboard...</p>
          </div>
        </div>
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
                Analytics Dashboard
              </h4>
              <p className="text-muted mb-0">Business performance and insights</p>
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

        {/* Time Range Filter */}
        <div className="row mb-4">
          <div className="col-12">
            <div className="card border-0 shadow-sm" style={{
              backgroundColor: 'white',
              borderRadius: '8px'
            }}>
              <div className="card-body px-4 py-3">
                <div className="d-flex align-items-center justify-content-between">
                  <div>
                    <h6 className="mb-0" style={{ color: '#7B3F00', fontWeight: '500' }}>
                      <i className="bi bi-calendar-range me-2"></i>
                      Time Range Filter
                    </h6>
                  </div>
                  <div className="btn-group">
                    <button
                      type="button"
                      className={`btn btn-sm px-3 py-2 ${timeRange === 'week' ? 'active' : ''}`}
                      onClick={() => setTimeRange('week')}
                      style={{
                        backgroundColor: timeRange === 'week' ? '#005B96' : 'transparent',
                        color: timeRange === 'week' ? 'white' : '#7B3F00',
                        border: timeRange === 'week' ? 'none' : '1px solid #F5F5DC',
                        borderRadius: '6px 0 0 6px',
                        fontWeight: '500',
                        fontSize: '14px'
                      }}
                    >
                      Week
                    </button>
                    <button
                      type="button"
                      className={`btn btn-sm px-3 py-2 ${timeRange === 'month' ? 'active' : ''}`}
                      onClick={() => setTimeRange('month')}
                      style={{
                        backgroundColor: timeRange === 'month' ? '#005B96' : 'transparent',
                        color: timeRange === 'month' ? 'white' : '#7B3F00',
                        border: timeRange === 'month' ? 'none' : '1px solid #F5F5DC',
                        borderRadius: '0',
                        fontWeight: '500',
                        fontSize: '14px'
                      }}
                    >
                      Month
                    </button>
                    <button
                      type="button"
                      className={`btn btn-sm px-3 py-2 ${timeRange === 'year' ? 'active' : ''}`}
                      onClick={() => setTimeRange('year')}
                      style={{
                        backgroundColor: timeRange === 'year' ? '#005B96' : 'transparent',
                        color: timeRange === 'year' ? 'white' : '#7B3F00',
                        border: timeRange === 'year' ? 'none' : '1px solid #F5F5DC',
                        borderRadius: '0 6px 6px 0',
                        fontWeight: '500',
                        fontSize: '14px'
                      }}
                    >
                      Year
                    </button>
                  </div>
                </div>
              </div>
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
                  className={`nav-link px-4 py-2 ${activeTab === 'overview' ? 'active' : ''}`}
                  onClick={() => setActiveTab('overview')}
                  style={{
                    backgroundColor: activeTab === 'overview' ? '#005B96' : 'transparent',
                    color: activeTab === 'overview' ? 'white' : '#7B3F00',
                    border: activeTab === 'overview' ? 'none' : '1px solid #F5F5DC',
                    borderRadius: '6px',
                    fontWeight: '500',
                    fontSize: '14px'
                  }}
                >
                  <i className="bi bi-speedometer2 me-2"></i>
                  Overview
                </button>
              </li>
              <li className="nav-item me-2">
                <button
                  className={`nav-link px-4 py-2 ${activeTab === 'sales' ? 'active' : ''}`}
                  onClick={() => setActiveTab('sales')}
                  style={{
                    backgroundColor: activeTab === 'sales' ? '#005B96' : 'transparent',
                    color: activeTab === 'sales' ? 'white' : '#7B3F00',
                    border: activeTab === 'sales' ? 'none' : '1px solid #F5F5DC',
                    borderRadius: '6px',
                    fontWeight: '500',
                    fontSize: '14px'
                  }}
                >
                  <i className="bi bi-graph-up me-2"></i>
                  Sales
                </button>
              </li>
              <li className="nav-item">
                <button
                  className={`nav-link px-4 py-2 ${activeTab === 'customers' ? 'active' : ''}`}
                  onClick={() => setActiveTab('customers')}
                  style={{
                    backgroundColor: activeTab === 'customers' ? '#005B96' : 'transparent',
                    color: activeTab === 'customers' ? 'white' : '#7B3F00',
                    border: activeTab === 'customers' ? 'none' : '1px solid #F5F5DC',
                    borderRadius: '6px',
                    fontWeight: '500',
                    fontSize: '14px'
                  }}
                >
                  <i className="bi bi-people me-2"></i>
                  Customers
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Tab Content */}
        <div className="tab-content">
          {/* Overview Tab */}
          {activeTab === 'overview' && analytics && (
            <>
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
                          <h6 className="text-muted mb-1" style={{ fontSize: '12px' }}>Total Revenue</h6>
                          <h4 className="mb-0" style={{ color: '#005B96', fontWeight: '600' }}>
                            £{calculateTotalRevenue().toLocaleString()}
                          </h4>
                        </div>
                        <i className="bi bi-currency-pound" style={{ fontSize: '24px', color: '#005B96' }}></i>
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
                          <h6 className="text-muted mb-1" style={{ fontSize: '12px' }}>Total Orders</h6>
                          <h4 className="mb-0" style={{ color: '#28a745', fontWeight: '600' }}>
                            {analytics.overview?.totalOrders?.toLocaleString() || '0'}
                          </h4>
                        </div>
                        <i className="bi bi-cart-check" style={{ fontSize: '24px', color: '#28a745' }}></i>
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
                          <h6 className="text-muted mb-1" style={{ fontSize: '12px' }}>Total Customers</h6>
                          <h4 className="mb-0" style={{ color: '#7B3F00', fontWeight: '600' }}>
                            {analytics.overview?.totalUsers?.toLocaleString() || '0'}
                          </h4>
                        </div>
                        <i className="bi bi-people" style={{ fontSize: '24px', color: '#FFD700' }}></i>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="col-6 col-md-3">
                  <div className="card border-0 shadow-sm h-100" style={{ 
                    backgroundColor: 'white',
                    borderRadius: '8px',
                    borderLeft: '4px solid #dc3545'
                  }}>
                    <div className="card-body p-3">
                      <div className="d-flex align-items-center justify-content-between">
                        <div>
                          <h6 className="text-muted mb-1" style={{ fontSize: '12px' }}>Low Stock Items</h6>
                          <h4 className="mb-0" style={{ color: '#dc3545', fontWeight: '600' }}>
                            {analytics.lowStockProducts?.length || '0'}
                          </h4>
                        </div>
                        <i className="bi bi-exclamation-triangle" style={{ fontSize: '24px', color: '#dc3545' }}></i>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Charts Row */}
              <div className="row g-3 mb-4">
                <div className="col-md-8">
                  <div className="card border-0 shadow-sm h-100" style={{
                    backgroundColor: 'white',
                    borderRadius: '8px'
                  }}>
                    <div className="card-header bg-white border-0" style={{ borderRadius: '8px 8px 0 0' }}>
                      <h6 className="mb-0" style={{ color: '#005B96', fontWeight: '500' }}>
                        <i className="bi bi-graph-up me-2"></i>
                        Revenue Trend
                      </h6>
                    </div>
                    <div className="card-body">
                      <div style={{ height: '300px' }}>
                        <Line data={prepareRevenueChartData()} options={chartOptions} />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="col-md-4">
                  <div className="card border-0 shadow-sm h-100" style={{
                    backgroundColor: 'white',
                    borderRadius: '8px'
                  }}>
                    <div className="card-header bg-white border-0" style={{ borderRadius: '8px 8px 0 0' }}>
                      <h6 className="mb-0" style={{ color: '#005B96', fontWeight: '500' }}>
                        <i className="bi bi-pie-chart me-2"></i>
                        Orders by Status
                      </h6>
                    </div>
                    <div className="card-body">
                      <div style={{ height: '300px' }}>
                        <Doughnut data={prepareOrderStatusData()} options={chartOptions} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Sales Tab */}
          {activeTab === 'sales' && analytics && (
            <div className="row g-3">
              <div className="col-md-8">
                <div className="card border-0 shadow-sm" style={{
                  backgroundColor: 'white',
                  borderRadius: '8px'
                }}>
                  <div className="card-header bg-white border-0" style={{ borderRadius: '8px 8px 0 0' }}>
                    <h6 className="mb-0" style={{ color: '#005B96', fontWeight: '500' }}>
                      <i className="bi bi-bar-chart me-2"></i>
                      Sales by Category
                    </h6>
                  </div>
                  <div className="card-body">
                    <div style={{ height: '400px' }}>
                      <Bar data={prepareCategoryChartData()} options={chartOptions} />
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-md-4">
                <div className="card border-0 shadow-sm" style={{
                  backgroundColor: 'white',
                  borderRadius: '8px'
                }}>
                  <div className="card-header bg-white border-0" style={{ borderRadius: '8px 8px 0 0' }}>
                    <h6 className="mb-0" style={{ color: '#005B96', fontWeight: '500' }}>
                      <i className="bi bi-trophy me-2"></i>
                      Top Selling Categories
                    </h6>
                  </div>
                  <div className="card-body">
                    {analytics.categorySales?.length > 0 ? (
                      <div className="list-group list-group-flush">
                        {analytics.categorySales.slice(0, 5).map((category, index) => (
                          <div key={category._id || index} className="list-group-item border-0 px-0 py-2" style={{
                            backgroundColor: index % 2 === 0 ? '#F5F5DC' : 'transparent',
                            borderRadius: '6px',
                            marginBottom: '2px'
                          }}>
                            <div className="d-flex justify-content-between align-items-center">
                              <div>
                                <span className="fw-bold" style={{ color: '#005B96' }}>
                                  {index + 1}. {category.categoryName || 'Unknown'}
                                </span>
                                <br />
                                <small className="text-muted">{category.totalSales || '0'} units sold</small>
                              </div>
                              <span className="badge px-2 py-1" style={{
                                backgroundColor: '#005B96',
                                color: 'white',
                                borderRadius: '6px'
                              }}>
                                £{category.totalRevenue?.toLocaleString() || '0'}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-4">
                        <i className="bi bi-graph-up" style={{ fontSize: '48px', color: '#F5F5DC' }}></i>
                        <p className="mt-2 text-muted">No sales data available</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Customers Tab */}
          {activeTab === 'customers' && analytics && (
            <div className="row g-3">
              <div className="col-md-6">
                <div className="card border-0 shadow-sm" style={{
                  backgroundColor: 'white',
                  borderRadius: '8px'
                }}>
                  <div className="card-header bg-white border-0" style={{ borderRadius: '8px 8px 0 0' }}>
                    <h6 className="mb-0" style={{ color: '#005B96', fontWeight: '500' }}>
                      <i className="bi bi-graph-up-arrow me-2"></i>
                      Customer Growth
                    </h6>
                  </div>
                  <div className="card-body">
                    <div style={{ height: '300px' }}>
                      <Line data={prepareCustomerGrowthData()} options={chartOptions} />
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-md-6">
                <div className="card border-0 shadow-sm" style={{
                  backgroundColor: 'white',
                  borderRadius: '8px'
                }}>
                  <div className="card-header bg-white border-0" style={{ borderRadius: '8px 8px 0 0' }}>
                    <h6 className="mb-0" style={{ color: '#005B96', fontWeight: '500' }}>
                      <i className="bi bi-person-lines-fill me-2"></i>
                      Customer Insights
                    </h6>
                  </div>
                  <div className="card-body">
                    <div className="row text-center mb-3">
                      <div className="col-6 mb-3">
                        <div className="p-3" style={{ 
                          backgroundColor: '#F5F5DC', 
                          borderRadius: '8px',
                          border: '1px solid #E5E5DC'
                        }}>
                          <h4 style={{ color: '#005B96', margin: 0, fontWeight: '600' }}>
                            {analytics.overview?.totalUsers || '0'}
                          </h4>
                          <small className="text-muted" style={{ fontWeight: '500' }}>Total Customers</small>
                        </div>
                      </div>
                      <div className="col-6 mb-3">
                        <div className="p-3" style={{ 
                          backgroundColor: '#F5F5DC', 
                          borderRadius: '8px',
                          border: '1px solid #E5E5DC'
                        }}>
                          <h4 style={{ color: '#28a745', margin: 0, fontWeight: '600' }}>
                            {analytics.overview?.todayUsers || '0'}
                          </h4>
                          <small className="text-muted" style={{ fontWeight: '500' }}>New Today</small>
                        </div>
                      </div>
                    </div>
                    {analytics.topCustomers?.length > 0 ? (
                      <div className="mt-3">
                        <h6 className="mb-3" style={{ color: '#7B3F00', fontWeight: '500' }}>
                          <i className="bi bi-star me-2"></i>
                          Top Customers
                        </h6>
                        <div className="list-group list-group-flush">
                          {analytics.topCustomers.slice(0, 5).map((customer, index) => (
                            <div key={customer._id || index} className="list-group-item border-0 px-0 py-2" style={{
                              backgroundColor: index % 2 === 0 ? '#F5F5DC' : 'transparent',
                              borderRadius: '6px',
                              marginBottom: '2px'
                            }}>
                              <div className="d-flex justify-content-between align-items-center">
                                <div>
                                  <div className="fw-bold" style={{ color: '#005B96' }}>
                                    {customer.customer?.name || 'Unknown Customer'}
                                  </div>
                                  <small className="text-muted">{customer.customer?.email || 'No email'}</small>
                                </div>
                                <div className="text-end">
                                  <div className="fw-bold" style={{ color: '#28a745' }}>
                                    £{customer.totalSpent?.toLocaleString() || '0'}
                                  </div>
                                  <small className="text-muted">{customer.orderCount || '0'} orders</small>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-3">
                        <i className="bi bi-people" style={{ fontSize: '48px', color: '#F5F5DC' }}></i>
                        <p className="mt-2 text-muted">No customer data available</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
import React, { useEffect, useState } from 'react';

import { getAllUsers } from '../../../services/userService';

const UsersList = () => {
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const { users, pagination } = await getAllUsers();
        setUsers(users);
        setPagination(pagination);
      } catch (err) {
        setError(err.message || 'Error fetching users');
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  const getInitials = (name) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const getRoleColor = (role) => {
    switch (role?.toLowerCase()) {
      case 'admin':
        return { backgroundColor: '#005B96', color: 'white' };
      case 'manager':
        return { backgroundColor: '#FFD700', color: '#7B3F00' };
      case 'user':
        return { backgroundColor: '#F5F5DC', color: '#7B3F00' };
      default:
        return { backgroundColor: '#F5F5DC', color: '#7B3F00' };
    }
  };

  // Filter users
  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = !filterRole || user.role === filterRole;
    const matchesStatus = !filterStatus || 
                         (filterStatus === 'active' && user.isActive) ||
                         (filterStatus === 'inactive' && !user.isActive);
    return matchesSearch && matchesRole && matchesStatus;
  });

  // Get unique roles for filter
  const uniqueRoles = [...new Set(users.map(user => user.role))];

  // Statistics
  const stats = {
    total: users.length,
    active: users.filter(u => u.isActive).length,
    inactive: users.filter(u => !u.isActive).length,
    admins: users.filter(u => u.role?.toLowerCase() === 'admin').length
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border" style={{ color: '#005B96' }}>
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-3 text-muted">Loading users...</p>
      </div>
    );
  }

  return (
    <div>
  <div className="admin-dashboard" style={{ backgroundColor: '#FAF9F6', minHeight: '100vh' }}>
  <div className="container-fluid px-4 py-3">
    {/* Header */}
    <div className="dashboard-header mb-4">
      <div className="row align-items-center">
        <div className="col-md-6">
          <h4 className="mb-1" style={{ color: '#005B96', fontWeight: '600' }}>
            User Management
          </h4>
          <p className="text-muted mb-0">Manage system users and permissions</p>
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
                <h6 className="text-muted mb-1" style={{ fontSize: '12px' }}>Total Users</h6>
                <h4 className="mb-0" style={{ color: '#005B96', fontWeight: '600' }}>{stats.total}</h4>
              </div>
              <i className="bi bi-people" style={{ fontSize: '24px', color: '#005B96' }}></i>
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
                <h6 className="text-muted mb-1" style={{ fontSize: '12px' }}>Active Users</h6>
                <h4 className="mb-0" style={{ color: '#28a745', fontWeight: '600' }}>{stats.active}</h4>
              </div>
              <i className="bi bi-person-check" style={{ fontSize: '24px', color: '#28a745' }}></i>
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
                <h6 className="text-muted mb-1" style={{ fontSize: '12px' }}>Inactive Users</h6>
                <h4 className="mb-0" style={{ color: '#dc3545', fontWeight: '600' }}>{stats.inactive}</h4>
              </div>
              <i className="bi bi-person-x" style={{ fontSize: '24px', color: '#dc3545' }}></i>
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
                <h6 className="text-muted mb-1" style={{ fontSize: '12px' }}>Administrators</h6>
                <h4 className="mb-0" style={{ color: '#7B3F00', fontWeight: '600' }}>{stats.admins}</h4>
              </div>
              <i className="bi bi-shield-check" style={{ fontSize: '24px', color: '#FFD700' }}></i>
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
                  <i className="bi bi-search" style={{ color: '#7B3F00' }}></i>
                </span>
                <input
                  type="text"
                  className="form-control border-0"
                  placeholder="Search users..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{ backgroundColor: '#F5F5DC', fontSize: '14px' }}
                />
              </div>
            </div>
            
            <div className="col-md-3">
              <select
                className="form-select border-0"
                value={filterRole}
                onChange={(e) => setFilterRole(e.target.value)}
                style={{ backgroundColor: '#F5F5DC', fontSize: '14px' }}
              >
                <option value="">All Roles</option>
                {uniqueRoles.map(role => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-md-3">
              <select
                className="form-select border-0"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                style={{ backgroundColor: '#F5F5DC', fontSize: '14px' }}
              >
                <option value="">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>

            <div className="col-md-2 text-end">
              <span className="text-muted" style={{ fontSize: '14px' }}>
                {filteredUsers.length} of {users.length} users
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

      {/* Users Table */}
      <div className="card border-0 shadow-sm" style={{ 
        backgroundColor: 'white',
        borderRadius: '8px'
      }}>
        <div className="card-body p-0">
          {filteredUsers.length === 0 ? (
            <div className="text-center py-5">
              <i className="bi bi-people" style={{ fontSize: '48px', color: '#F5F5DC' }}></i>
              <p className="mt-3 text-muted">
                {searchTerm || filterRole || filterStatus 
                  ? 'No users match your search criteria'
                  : 'No users found.'
                }
              </p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead style={{ backgroundColor: '#F5F5DC' }}>
                  <tr>
                    <th className="border-0 py-3 px-4" style={{ color: '#7B3F00', fontWeight: '600', fontSize: '13px' }}>
                      USER
                    </th>
                    <th className="border-0 py-3" style={{ color: '#7B3F00', fontWeight: '600', fontSize: '13px' }}>
                      PHONE
                    </th>
                    <th className="border-0 py-3" style={{ color: '#7B3F00', fontWeight: '600', fontSize: '13px' }}>
                      ROLE
                    </th>
                    <th className="border-0 py-3" style={{ color: '#7B3F00', fontWeight: '600', fontSize: '13px' }}>
                      STATUS
                    </th>
                    <th className="border-0 py-3" style={{ color: '#7B3F00', fontWeight: '600', fontSize: '13px' }}>
                      CREATED
                    </th>
                    <th className="border-0 py-3" style={{ color: '#7B3F00', fontWeight: '600', fontSize: '13px' }}>
                      LAST LOGIN
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map(user => (
                    <tr key={user._id} className="border-bottom">
                      <td className="px-4 py-3">
                        <div className="d-flex align-items-center">
                          <div className="flex-shrink-0 me-3">
                            <div className="rounded-circle d-flex align-items-center justify-content-center" 
                                 style={{ 
                                   width: '40px', 
                                   height: '40px', 
                                   backgroundColor: '#005B96',
                                   color: 'white',
                                   fontWeight: '600',
                                   fontSize: '14px'
                                 }}>
                              {getInitials(user.name)}
                            </div>
                          </div>
                          <div>
                            <h6 className="mb-0" style={{ color: '#005B96', fontWeight: '600', fontSize: '14px' }}>
                              {user.name}
                            </h6>
                            <small className="text-muted">{user.email}</small>
                          </div>
                        </div>
                      </td>
                      <td className="py-3" style={{ color: '#7B3F00', fontWeight: '500', fontSize: '14px' }}>
                        {user.phone || '-'}
                      </td>
                      <td className="py-3">
                        <span className="badge" style={getRoleColor(user.role)}>
                          {user.role}
                        </span>
                      </td>
                      <td className="py-3">
                        <span className="badge" style={{
                          backgroundColor: user.isActive ? '#28a745' : '#dc3545',
                          color: 'white',
                          fontSize: '11px'
                        }}>
                          {user.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="py-3" style={{ color: '#7B3F00', fontSize: '14px' }}>
                        {formatDate(user.createdAt)}
                      </td>
                      <td className="py-3" style={{ color: '#7B3F00', fontSize: '14px' }}>
                        {user.lastLogin ? formatDate(user.lastLogin) : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Pagination info */}
      {pagination && pagination.totalPages > 1 && (
        <div className="d-flex justify-content-between align-items-center mt-3">
          <small className="text-muted">
            Showing {pagination.currentPage} of {pagination.totalPages} pages
          </small>
          <small className="text-muted">
            Total: {pagination.totalUsers} users
          </small>
        </div>
      )}
    </div>
    </div>
    </div>
  );
};

export default UsersList;
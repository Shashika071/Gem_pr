import React, { useEffect, useState } from 'react';

import { api } from '../../utils/api';

const Profile = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({ name: '', phone: '' });
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchUserProfile();
  }, []);

  const fetchUserProfile = async () => {
    try {
      setLoading(true);
      const response = await api.get('/user/profile');
      if (response.data.success) {
        const userData = response.data.data.user;

        // Convert string dates to Date objects
        userData.createdAt = new Date(userData.createdAt);
        userData.lastLogin = new Date(userData.lastLogin);

        setUser(userData);
        setFormData({ name: userData.name, phone: userData.phone });
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      setMessage({ type: 'error', text: 'Failed to load profile data' });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await api.put('/user/profile', formData);
      if (response.data.success) {
        setEditing(false);
        setMessage({ type: 'success', text: 'Profile updated successfully!' });

        // Refresh profile data from server
        await fetchUserProfile();

        setTimeout(() => setMessage({ type: '', text: '' }), 3000);
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to update profile',
      });
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    if (isNaN(date)) return 'N/A';
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  if (loading) {
    return (
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '50vh',
          backgroundColor: '#FAF9F6',
        }}
      >
        <div>Loading your profile...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '50vh',
          backgroundColor: '#FAF9F6',
        }}
      >
        <div>Error loading profile. Please try again.</div>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: '#FAF9F6', minHeight: '100vh', padding: '2rem 0' }}>
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-8 col-lg-6">
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '12px',
                padding: '2.5rem',
                boxShadow: '0 5px 20px rgba(0,0,0,0.08)',
                border: '1px solid rgba(123, 63, 0, 0.1)',
              }}
            >
              <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                <h2 style={{ color: '#7B3F00', fontWeight: 'bold', marginBottom: '0.5rem' }}>
                  My Profile
                </h2>
                <p style={{ color: '#1C3C29' }}>Manage your account information</p>
              </div>

              {message.text && (
                <div
                  className={`alert ${message.type === 'success' ? 'alert-success' : 'alert-danger'}`}
                  style={{
                    borderRadius: '8px',
                    backgroundColor:
                      message.type === 'success' ? 'rgba(58, 107, 53, 0.1)' : 'rgba(220, 53, 69, 0.1)',
                    border:
                      message.type === 'success'
                        ? '1px solid rgba(58, 107, 53, 0.2)'
                        : '1px solid rgba(220, 53, 69, 0.2)',
                    color: message.type === 'success' ? '#3A6B35' : '#DC3545',
                  }}
                >
                  {message.text}
                </div>
              )}

              {!editing ? (
                <>
                  {/* View Mode */}
                  <div style={{ marginBottom: '2rem' }}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: '1.5rem',
                      }}
                    >
                      <h4 style={{ color: '#7B3F00', margin: 0 }}>Personal Information</h4>
                      <button
                        onClick={() => setEditing(true)}
                        style={{
                          backgroundColor: '#005B96',
                          color: '#FFFFFF',
                          border: 'none',
                          padding: '0.5rem 1rem',
                          borderRadius: '6px',
                          fontSize: '0.9rem',
                          cursor: 'pointer',
                          transition: 'all 0.3s ease',
                        }}
                        onMouseOver={(e) => {
                          e.target.style.backgroundColor = '#004274';
                        }}
                        onMouseOut={(e) => {
                          e.target.style.backgroundColor = '#005B96';
                        }}
                      >
                        Edit Profile
                      </button>
                    </div>

                    <div style={{ backgroundColor: 'rgba(245, 245, 220, 0.3)', borderRadius: '8px', padding: '1.5rem' }}>
                      <div style={{ marginBottom: '1rem', display: 'flex' }}>
                        <div style={{ width: '120px', color: '#7B3F00', fontWeight: '500' }}>Name:</div>
                        <div style={{ color: '#1C3C29' }}>{user.name}</div>
                      </div>
                      <div style={{ marginBottom: '1rem', display: 'flex' }}>
                        <div style={{ width: '120px', color: '#7B3F00', fontWeight: '500' }}>Email:</div>
                        <div style={{ color: '#1C3C29' }}>{user.email}</div>
                      </div>
                      <div style={{ marginBottom: '1rem', display: 'flex' }}>
                        <div style={{ width: '120px', color: '#7B3F00', fontWeight: '500' }}>Phone:</div>
                        <div style={{ color: '#1C3C29' }}>{user.phone || 'Not provided'}</div>
                      </div>
                      <div style={{ marginBottom: '1rem', display: 'flex' }}>
                        <div style={{ width: '120px', color: '#7B3F00', fontWeight: '500' }}>Role:</div>
                        <div
                          style={{
                            color: '#1C3C29',
                            textTransform: 'capitalize',
                            backgroundColor: 'rgba(0, 91, 150, 0.1)',
                            padding: '0.2rem 0.5rem',
                            borderRadius: '4px',
                            fontSize: '0.85rem',
                          }}
                        >
                          {user.role}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h5 style={{ color: '#7B3F00', marginBottom: '1rem' }}>Account Information</h5>
                    <div style={{ backgroundColor: 'rgba(245, 245, 220, 0.3)', borderRadius: '8px', padding: '1.5rem' }}>
                      <div style={{ marginBottom: '1rem', display: 'flex' }}>
                        <div style={{ width: '120px', color: '#7B3F00', fontWeight: '500' }}>Member since:</div>
                        <div style={{ color: '#1C3C29' }}>{formatDate(user.createdAt)}</div>
                      </div>
                      <div style={{ display: 'flex' }}>
                        <div style={{ width: '120px', color: '#7B3F00', fontWeight: '500' }}>Last login:</div>
                        <div style={{ color: '#1C3C29' }}>{formatDate(user.lastLogin)}</div>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  {/* Edit Mode */}
                  <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: '2rem' }}>
                      <h4 style={{ color: '#7B3F00', marginBottom: '1.5rem' }}>Edit Personal Information</h4>

                      <div style={{ marginBottom: '1.5rem' }}>
                        <label htmlFor="name" style={{ display: 'block', color: '#7B3F00', fontWeight: '500', marginBottom: '0.5rem' }}>
                          Full Name
                        </label>
                        <input
                          type="text"
                          id="name"
                          name="name"
                          value={formData.name}
                          onChange={handleInputChange}
                          required
                          style={{
                            width: '100%',
                            padding: '0.75rem',
                            borderRadius: '6px',
                            border: '1px solid #005B96',
                            backgroundColor: '#FFFFFF',
                            color: '#1C3C29',
                            fontSize: '1rem',
                          }}
                        />
                      </div>

                      <div style={{ marginBottom: '1.5rem' }}>
                        <label htmlFor="email" style={{ display: 'block', color: '#7B3F00', fontWeight: '500', marginBottom: '0.5rem' }}>
                          Email Address
                        </label>
                        <input
                          type="email"
                          id="email"
                          value={user.email}
                          disabled
                          style={{
                            width: '100%',
                            padding: '0.75rem',
                            borderRadius: '6px',
                            border: '1px solid #CCCCCC',
                            backgroundColor: '#F5F5F5',
                            color: '#666666',
                            fontSize: '1rem',
                          }}
                        />
                        <small style={{ color: '#1C3C29', fontSize: '0.85rem' }}>Email cannot be changed</small>
                      </div>

                      <div style={{ marginBottom: '1.5rem' }}>
                        <label htmlFor="phone" style={{ display: 'block', color: '#7B3F00', fontWeight: '500', marginBottom: '0.5rem' }}>
                          Phone Number
                        </label>
                        <input
                          type="tel"
                          id="phone"
                          name="phone"
                          value={formData.phone}
                          onChange={handleInputChange}
                          style={{
                            width: '100%',
                            padding: '0.75rem',
                            borderRadius: '6px',
                            border: '1px solid #005B96',
                            backgroundColor: '#FFFFFF',
                            color: '#1C3C29',
                            fontSize: '1rem',
                          }}
                        />
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '1rem' }}>
                      <button
                        type="submit"
                        style={{
                          backgroundColor: '#7B3F00',
                          color: '#FFD700',
                          border: 'none',
                          padding: '0.75rem 1.5rem',
                          borderRadius: '6px',
                          fontSize: '1rem',
                          fontWeight: '500',
                          cursor: 'pointer',
                          transition: 'all 0.3s ease',
                          flex: 1,
                        }}
                        onMouseOver={(e) => {
                          e.target.style.backgroundColor = '#FFD700';
                          e.target.style.color = '#7B3F00';
                        }}
                        onMouseOut={(e) => {
                          e.target.style.backgroundColor = '#7B3F00';
                          e.target.style.color = '#FFD700';
                        }}
                      >
                        Save Changes
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditing(false);
                          setFormData({ name: user.name, phone: user.phone });
                          setMessage({ type: '', text: '' });
                        }}
                        style={{
                          backgroundColor: 'transparent',
                          color: '#005B96',
                          border: '1px solid #005B96',
                          padding: '0.75rem 1.5rem',
                          borderRadius: '6px',
                          fontSize: '1rem',
                          fontWeight: '500',
                          cursor: 'pointer',
                          transition: 'all 0.3s ease',
                          flex: 1,
                        }}
                        onMouseOver={(e) => {
                          e.target.style.backgroundColor = '#005B96';
                          e.target.style.color = '#FFFFFF';
                        }}
                        onMouseOut={(e) => {
                          e.target.style.backgroundColor = 'transparent';
                          e.target.style.color = '#005B96';
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;

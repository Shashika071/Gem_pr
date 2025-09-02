import React, { useState } from 'react';

import { api } from '../../utils/api';
import { assets } from '../../assets/assets';
import { toast } from 'react-toastify';

const Login = ({ onLoginSuccess, onShowRegister }) => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await api.post('/user/login', formData);

      if (response.data.success) {
        // Save token and user to localStorage
        localStorage.setItem('token', response.data.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.data.user));

        toast.success('Login successful!', { position: 'top-right', autoClose: 3000 });

        // Call App.js handler to refresh navbar only
        if (onLoginSuccess) onLoginSuccess(response.data.data.user);
      } else {
        toast.error(response.data.message || 'Login failed.');
      }
    } catch (error) {
      console.error(error);
      toast.error('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '20px' }}>
      {/* Logo */}
      <div style={{ textAlign: 'center', marginBottom: '30px' }}>
        <img
          src={assets.Logo}
          alt="Logo"
          style={{
            width: '70px',
            height: '70px',
            borderRadius: '18px',
            boxShadow: '0 8px 25px rgba(0, 91, 150, 0.25)',
            display: 'block',
            margin: '0 auto 20px',
            objectFit: 'cover',
          }}
        />
        <h3 style={{ color: '#1C3C29', fontSize: '24px', fontWeight: '700', marginBottom: '10px' }}>
          Welcome Back
        </h3>
        <p style={{ color: '#3A6B35', fontSize: '16px', margin: 0 }}>Sign in to your Ceylon account</p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '20px' }}>
          <label style={{ color: '#1C3C29', fontWeight: '600', fontSize: '14px', display: 'block', marginBottom: '8px' }}>Email Address</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
            placeholder="Enter your email address"
            style={{
              border: '2px solid #F5F5DC',
              borderRadius: '10px',
              padding: '12px 15px',
              backgroundColor: '#FAF9F6',
              width: '100%',
              boxSizing: 'border-box',
              fontSize: '14px',
            }}
          />
        </div>

        <div style={{ marginBottom: '25px' }}>
          <label style={{ color: '#1C3C29', fontWeight: '600', fontSize: '14px', display: 'block', marginBottom: '8px' }}>Password</label>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            required
            placeholder="Enter your password"
            style={{
              border: '2px solid #F5F5DC',
              borderRadius: '10px',
              padding: '12px 15px',
              backgroundColor: '#FAF9F6',
              width: '100%',
              boxSizing: 'border-box',
              fontSize: '14px',
            }}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          style={{
            background: loading ? '#7B3F00' : 'linear-gradient(135deg, #3A6B35 0%, #2A4D29 100%)',
            color: '#FAF9F6',
            border: 'none',
            borderRadius: '10px',
            padding: '14px 20px',
            width: '100%',
            fontSize: '16px',
            fontWeight: '600',
            cursor: loading ? 'not-allowed' : 'pointer',
            marginBottom: '20px',
          }}
        >
          {loading ? 'Signing In...' : 'Sign In'}
        </button>
      </form>

      <div style={{ textAlign: 'center' }}>
        <p style={{ color: '#3A6B35', margin: 0, fontSize: '14px' }}>
          Don't have an account?{' '}
          <button
            onClick={onShowRegister}
            style={{ color: '#005B96', background: 'none', border: 'none', textDecoration: 'underline', cursor: 'pointer', fontWeight: '600' }}
          >
            Create Account
          </button>
        </p>
      </div>
    </div>
  );
};

export default Login;

import React, { useState } from 'react';
import { ToastContainer, toast } from 'react-toastify';

import { api } from '../../utils/api';
import { assets } from '../../assets/assets';

const Register = ({ onRegisterSuccess, onShowLogin }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match!', { position: "top-right", autoClose: 3000, theme: "colored" });
      return;
    }

    setLoading(true);

    try {
      const { confirmPassword, ...submitData } = formData;
      const response = await api.post('/user/register', submitData);

      if (response.data.success) {
        localStorage.setItem('token', response.data.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.data.user));

        toast.success('Registration successful!', { position: "top-right", autoClose: 2000, theme: "colored" });

        if (onRegisterSuccess) onRegisterSuccess(response.data.data.user);
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Registration failed. Please try again.';
      toast.error(errorMessage, { position: "top-right", autoClose: 3000, theme: "colored" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div 
      style={{
    
        maxWidth: '400px',
        margin: '0 auto',
        height: '100vh',
        overflowY: 'auto',
        scrollbarWidth: 'none', // Firefox
        msOverflowStyle: 'none' // IE 10+
      }}
    >
      {/* Hide scrollbar for Webkit */}
      <style>
        {`
          ::-webkit-scrollbar {
            display: none;
          }
        `}
      </style>

      {/* Logo */}
      <div className="text-center mb-4">
        <img 
          src={assets.Logo} 
          alt="Logo" 
          style={{ 
            width: '70px', 
            height: '70px', 
            borderRadius: '18px', 
            marginBottom: '15px', 
            objectFit: 'cover',
            boxShadow: '0 8px 25px rgba(0, 91, 150, 0.25)',
            display: 'block',
            marginLeft: 'auto',
            marginRight: 'auto'
          }} 
        />
        <h3 className="fw-bold" style={{ color: '#1C3C29' }}>Create Account</h3>
        <p style={{ color: '#3A6B35' }}>Join us and start shopping today</p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit}>
        {['name','email','phone','password','confirmPassword'].map((field, i) => {
          const labels = {
            name: 'Full Name',
            email: 'Email Address',
            phone: 'Phone Number',
            password: 'Password',
            confirmPassword: 'Confirm Password'
          };
          const placeholders = {
            name: 'Enter your full name',
            email: 'Enter your email',
            phone: 'Enter your phone number',
            password: 'Create a password (min. 6 characters)',
            confirmPassword: 'Confirm your password'
          };
          const type = field.includes('password') ? 'password' : field === 'phone' ? 'tel' : 'text';
          return (
            <div className="mb-3" key={i}>
              <label htmlFor={field} className="form-label" style={{ color: '#1C3C29', fontWeight: '500' }}>
                {labels[field]}
              </label>
              <input
                type={type}
                className="form-control"
                id={field}
                name={field}
                value={formData[field]}
                onChange={handleChange}
                required
                minLength={field === 'password' ? 6 : undefined}
                style={{
                  borderColor: '2px solid #F5F5DC',
                  borderRadius: '8px',
                  padding: '10px',
                  backgroundColor: '#FAF9F6'
                }}
                placeholder={placeholders[field]}
              />
            </div>
          )
        })}

        <button
          type="submit"
          className="btn w-100 py-2 fw-bold"
          disabled={loading}
          style={{
            backgroundColor: '#3A6B35',
            color: '#FAF9F6',
            borderRadius: '8px',
            transition: 'all 0.3s ease'
          }}
        >
          {loading ? (
            <>
              <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
              Creating Account...
            </>
          ) : (
            'Create Account'
          )}
        </button>
      </form>

      <div className="text-center mt-4">
        <p style={{ color: '#3A6B35' }}>
          Already have an account?{' '}
          <button 
            onClick={onShowLogin}
            style={{ 
              color: '#005B96', 
              background: 'none',
              border: 'none',
              textDecoration: 'underline',
              cursor: 'pointer',
              fontWeight: '600',
            }}
          >
            Sign in here
          </button>
        </p>
      </div>

      <ToastContainer />
    </div>
  );
};

export default Register;

import 'react-toastify/dist/ReactToastify.css';

import React, { useEffect, useState } from "react";
import { ToastContainer, toast } from 'react-toastify';
import { api, setAuthToken }  from '../../utils/api';

import { assets } from '../../assets/assets';
import { useNavigate } from "react-router-dom";

const Login = () => {
  const [formData, setFormData] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [mounted, setMounted] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

 const handleSubmit = async (e) => {
  e.preventDefault();
  setIsLoading(true);

  try {
    const res = await api.post("/admin/login", formData);
    const token = res.data.token;

    localStorage.setItem("token", token);
    setAuthToken(token);

    toast.success("Authentication successful! Redirecting...", {
      position: "top-right",
      autoClose: 2000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
      progress: undefined,
    });

    setTimeout(() => {
      navigate("/dashboard/products");
    }, 1500);
  } catch (err) {
    toast.error(err.response?.data?.message || "Authentication failed. Please try again.", {
      position: "top-right",
      autoClose: 3000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
      progress: undefined,
    });
  } finally {
    setIsLoading(false);
  }
};

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
        
        .login-container {
          min-height: 100vh;
          background: linear-gradient(135deg, #005B96 0%, #F5F5DC 25%, #FAF9F6 50%, #F5F5DC 75%, #005B96 100%);
          position: relative;
          overflow: hidden;
          font-family: 'Inter', sans-serif;
        }

        .login-container::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-image: 
            radial-gradient(circle at 20% 50%, rgba(0, 91, 150, 0.15) 0%, transparent 50%),
            radial-gradient(circle at 80% 20%, rgba(245, 245, 220, 0.2) 0%, transparent 50%),
            radial-gradient(circle at 40% 80%, rgba(250, 249, 246, 0.1) 0%, transparent 50%);
          animation: gradientShift 20s ease-in-out infinite;
        }

        @keyframes gradientShift {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.8; }
        }

        .floating-shapes {
          position: absolute;
          width: 100%;
          height: 100%;
          overflow: hidden;
          z-index: 1;
        }

        .shape {
          position: absolute;
          opacity: 0.1;
          animation: float 20s infinite linear;
        }

        .shape:nth-child(1) {
          left: 10%;
          top: 20%;
          width: 80px;
          height: 80px;
          background: linear-gradient(45deg, #005B96, #F5F5DC);
          border-radius: 50%;
          animation-delay: 0s;
        }

        .shape:nth-child(2) {
          right: 10%;
          top: 60%;
          width: 60px;
          height: 60px;
          background: linear-gradient(45deg, #F5F5DC, #FAF9F6);
          border-radius: 20%;
          animation-delay: -7s;
        }

        .shape:nth-child(3) {
          left: 50%;
          bottom: 20%;
          width: 100px;
          height: 100px;
          background: linear-gradient(45deg, #FAF9F6, #005B96);
          border-radius: 30%;
          animation-delay: -14s;
        }

        @keyframes float {
          0% { transform: translateY(0px) rotate(0deg); }
          33% { transform: translateY(-20px) rotate(120deg); }
          66% { transform: translateY(10px) rotate(240deg); }
          100% { transform: translateY(0px) rotate(360deg); }
        }

        .main-card {
          backdrop-filter: blur(20px);
          background: rgba(28, 60, 41, 0.95);
          border: 1px solid rgba(255, 215, 0, 0.3);
          border-radius: 24px;
          box-shadow: 
            0 25px 50px -12px rgba(0, 0, 0, 0.8),
            0 0 0 1px rgba(255, 215, 0, 0.2),
            inset 0 1px 0 rgba(255, 215, 0, 0.1);
          transform: ${mounted ? 'translateY(0) scale(1)' : 'translateY(30px) scale(0.95)'};
          opacity: ${mounted ? '1' : '0'};
          transition: all 0.8s cubic-bezier(0.22, 1, 0.36, 1);
          position: relative;
          z-index: 10;
        }

        .glass-header {
          background: linear-gradient(135deg, rgba(28, 60, 41, 0.9) 0%, rgba(28, 60, 41, 0.8) 100%);
          border-bottom: 1px solid rgba(255, 215, 0, 0.3);
          border-radius: 24px 24px 0 0;
          padding: 2.5rem 2rem 2rem;
          text-align: center;
        }

        .logo-container {
          position: relative;
          display: inline-block;
          padding: 0.1rem 0.1rem;
          background: linear-gradient(135deg, #FAF9F6 0%, #F5F5DC 100%);
          border-radius: 24px;
          box-shadow: 
            0 15px 35px rgba(0, 0, 0, 0.3),
            0 5px 15px rgba(0, 0, 0, 0.2),
            0 0 0 2px rgba(255, 215, 0, 0.4),
            inset 0 1px 0 #FAF9F6;
          margin-bottom: 2rem;
          transform: ${mounted ? 'scale(1)' : 'scale(0.8)'};
          transition: all 0.6s cubic-bezier(0.22, 1, 0.36, 1) 0.2s;
          backdrop-filter: blur(10px);
        }

        .logo-glow {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 140%;
          height: 140%;
          background: radial-gradient(
            circle, 
            rgba(255, 215, 0, 0.4) 0%, 
            rgba(28, 60, 41, 0.3) 40%,
            transparent 80%
          );
          border-radius: 50%;
          animation: logoGlow 3s ease-in-out infinite;
          z-index: 0;
        }

        @keyframes logoGlow {
          0%, 100% { 
            opacity: 0.6; 
            transform: translate(-50%, -50%) scale(1);
            filter: blur(8px);
          }
          50% { 
            opacity: 1; 
            transform: translate(-50%, -50%) scale(1.2);
            filter: blur(12px);
          }
        }

        .main-title {
          color: #FFD700;
          font-size: 2.25rem;
          font-weight: 700;
          margin-bottom: 0.5rem;
          background: linear-gradient(135deg, #FFD700 0%, #FAF9F6 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          letter-spacing: -0.025em;
        }

        .subtitle {
          color: rgba(255, 215, 0, 0.8);
          font-size: 1rem;
          font-weight: 400;
          margin-bottom: 0;
        }

        .form-container {
          padding: 2rem;
          background: rgba(28, 60, 41, 0.7);
          border-radius: 0 0 24px 24px;
        }

        .premium-alert {
          border: none;
          border-radius: 16px;
          padding: 1rem 1.25rem;
          font-weight: 500;
          backdrop-filter: blur(10px);
          margin-bottom: 1.5rem;
          animation: slideIn 0.5s ease-out;
        }

        .premium-alert.error {
          background: rgba(239, 68, 68, 0.1);
          border: 1px solid rgba(239, 68, 68, 0.2);
          color: #fca5a5;
        }

        .premium-alert.success {
          background: rgba(34, 197, 94, 0.1);
          border: 1px solid rgba(34, 197, 94, 0.2);
          color: #86efac;
        }

        @keyframes slideIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .form-group {
          margin-bottom: 1.5rem;
          position: relative;
        }

        .form-label {
          color: #FFD700;
          font-weight: 600;
          font-size: 0.9rem;
          margin-bottom: 0.75rem;
          display: flex;
          align-items: center;
          letter-spacing: 0.025em;
        }

        .form-label i {
          color: #FFD700;
          margin-right: 0.5rem;
          font-size: 1rem;
        }

        .premium-input {
          width: 100%;
          padding: 1rem 1.25rem;
          font-size: 1rem;
          font-weight: 500;
          color: #1C3C29;
          background: rgba(250, 249, 246, 0.95);
          border: 2px solid rgba(255, 215, 0, 0.3);
          border-radius: 16px;
          transition: all 0.3s cubic-bezier(0.22, 1, 0.36, 1);
          backdrop-filter: blur(10px);
        }

        .premium-input:focus {
          outline: none;
          border-color: #FFD700;
          background: #FAF9F6;
          box-shadow: 
            0 0 0 4px rgba(255, 215, 0, 0.2),
            0 8px 25px rgba(255, 215, 0, 0.3);
          transform: translateY(-1px);
        }

        .premium-input::placeholder {
          color: rgba(28, 60, 41, 0.5);
          font-weight: 400;
        }

        .password-toggle {
          position: absolute;
          right: 1rem;
          top: 50%;
          transform: translateY(-50%);
          background: none;
          border: none;
          color: rgba(28, 60, 41, 0.7);
          cursor: pointer;
          font-size: 1.1rem;
          transition: color 0.3s ease;
          z-index: 10;
        }

        .password-toggle:hover {
          color: #1C3C29;
        }

        .premium-button {
          width: 100%;
          padding: 1.125rem 2rem;
          font-size: 1.1rem;
          font-weight: 600;
          color: #1C3C29;
          background: linear-gradient(135deg, #FFD700 0%, #F5F5DC 50%, #FFD700 100%);
          border: none;
          border-radius: 16px;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.22, 1, 0.36, 1);
          position: relative;
          overflow: hidden;
          box-shadow: 
            0 4px 15px rgba(255, 215, 0, 0.4),
            0 0 0 1px rgba(28, 60, 41, 0.1);
        }

        .premium-button:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 
            0 8px 25px rgba(255, 215, 0, 0.6),
            0 0 0 1px rgba(28, 60, 41, 0.2);
          background: linear-gradient(135deg, #ffdd33 0%, #f7f7e6 50%, #ffdd33 100%);
        }

        .premium-button:active:not(:disabled) {
          transform: translateY(0);
        }

        .premium-button:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .button-shimmer {
          position: absolute;
          top: 0;
          left: -100%;
          width: 100%;
          height: 100%;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(250, 249, 246, 0.4),
            transparent
          );
          animation: shimmer 2s infinite;
        }

        @keyframes shimmer {
          0% { left: -100%; }
          100% { left: 100%; }
        }

        .spinner {
          display: inline-block;
          width: 20px;
          height: 20px;
          border: 2px solid rgba(28, 60, 41, 0.3);
          border-radius: 50%;
          border-top-color: #1C3C29;
          animation: spin 1s ease-in-out infinite;
          margin-right: 0.5rem;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .footer-info {
          text-align: center;
          margin-top: 1.5rem;
        }

        .footer-text {
          color: rgba(255, 215, 0, 0.8);
          font-size: 0.8rem;
          font-weight: 400;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.375rem;
        }

        .footer-text i {
          color: #FFD700;
        }

        @media (max-width: 768px) {
          .main-card {
            margin: 1rem;
            border-radius: 20px;
          }
          
          .glass-header {
            padding: 2rem 1.5rem 1.5rem;
            border-radius: 20px 20px 0 0;
          }
          
          .form-container {
            padding: 1.5rem;
          }
          
          .main-title {
            font-size: 1.875rem;
          }
        }
      `}</style>

      <div className="login-container d-flex align-items-center justify-content-center">
        {/* Floating Background Shapes */}
        <div className="floating-shapes">
          <div className="shape"></div>
          <div className="shape"></div>
          <div className="shape"></div>
        </div>

        <div className="container" style={{ zIndex: 2, position: 'relative' }}>
          <div className="row justify-content-center">
            <div className="col-lg-5 col-md-6 col-sm-8">
              <div className="main-card">
                
                {/* Glass Header */}
                <div className="glass-header">
                  <div className="logo-container">
                    <div className="logo-glow"></div>
                    <img 
                      src={assets.Logo} 
                      alt="Company Logo" 
                      style={{ 
                        maxHeight: '100px',
                        position: 'relative',
                        zIndex: 2,
                        filter: 'drop-shadow(0 2px 8px rgba(0,0,0,0.1))'
                      }}
                    />
                  </div>
                  <h1 className="main-title">Admin Portal</h1>
                  <p className="subtitle">Secure access to your dashboard</p>
                </div>

                {/* Form Container */}
                <div className="form-container">
                  
                  {/* Alert Messages */}
                  {error && (
                    <div className="premium-alert error">
                      <i className="bi bi-exclamation-triangle-fill me-2"></i>
                      {error}
                    </div>
                  )}
                  
                  {success && (
                    <div className="premium-alert success">
                      <i className="bi bi-check-circle-fill me-2"></i>
                      {success}
                    </div>
                  )}

                  <form onSubmit={handleSubmit}>
                    {/* Username Field */}
                    <div className="form-group">
                      <label className="form-label">
                        <i className="bi bi-person-fill"></i>
                        Username
                      </label>
                      <input
                        type="text"
                        name="username"
                        value={formData.username}
                        onChange={handleChange}
                        className="premium-input"
                        placeholder="Enter your username"
                        required
                        disabled={isLoading}
                      />
                    </div>

                    {/* Password Field */}
                    <div className="form-group" style={{ position: 'relative' }}>
                      <label className="form-label">
                        <i className="bi bi-lock-fill"></i>
                        Password
                      </label>
                      <input
                        type={showPassword ? "text" : "password"}
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        className="premium-input"
                        placeholder="Enter your password"
                        required
                        disabled={isLoading}
                        style={{ paddingRight: '3rem' }}
                      />
                      <button
                        type="button"
                        className="password-toggle"
                        onClick={() => setShowPassword(!showPassword)}
                        disabled={isLoading}
                      >
                        <i className={`bi bi-eye${showPassword ? '-slash' : ''}-fill`}></i>
                      </button>
                    </div>

                    {/* Login Button */}
                    <button
                      type="submit"
                      className="premium-button"
                      disabled={isLoading}
                    >
                      <div className="button-shimmer"></div>
                      {isLoading ? (
                        <>
                          <div className="spinner"></div>
                          Authenticating...
                        </>
                      ) : (
                        <>
                          <i className="bi bi-box-arrow-in-right me-2"></i>
                          Sign In Securely
                        </>
                      )}
                    </button>
                  </form>

                  {/* Security Badge */}
                </div>
              </div>

              {/* Footer Info */}
              <div className="footer-info">
                <div className="footer-text">
                  <i className="bi bi-patch-check-fill"></i>
                  Trusted by professionals worldwide
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <ToastContainer
      position="top-right"
      autoClose={3000}
      hideProgressBar={false}
      newestOnTop={false}
      closeOnClick
      rtl={false}
      pauseOnFocusLoss
      draggable
      pauseOnHover
    />
    </>
  );
};

export default Login;
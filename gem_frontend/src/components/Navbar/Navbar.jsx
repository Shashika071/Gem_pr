import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import Login from '../Login/Login';
import Register from '../Register/Register';
import { assets } from '../../assets/assets';
import { useCart } from '../../App';

const Navbar = ({  onLoginSuccess, isLoggedIn, onLogoutClick }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { cartCount } = useCart();

  // Function to handle navigation
  const handleNavigation = (path) => {
    navigate(path);
    setIsMenuOpen(false);
    setShowUserDropdown(false);
    
    // Scroll to top if we're already on the same page
    if (location.pathname === path) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Function to handle search
  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
      setIsMenuOpen(false);
      setShowUserDropdown(false);
    }
  };

  // Toggle user dropdown
  const toggleUserDropdown = () => {
    setShowUserDropdown(!showUserDropdown);
  };

  // Handle logout
  const handleLogout = () => {
    onLogoutClick();
    setShowUserDropdown(false);
    setIsMenuOpen(false);
    navigate('/');
  };

  // Handle login button click - show login modal   
  const handleLoginClick = () => {
    setShowLoginModal(true);
    setIsMenuOpen(false);
  };

  // Handle successful login
  const handleLoginSuccess = (user) => {
    setShowLoginModal(false);
    if (onLoginSuccess) {
      onLoginSuccess(user);
      
    }
  };

  // Switch to register modal
  const showRegister = () => {
    setShowLoginModal(false);
    setShowRegisterModal(true);
  };

  // Switch to login modal
  const showLogin = () => {
    setShowRegisterModal(false);
    setShowLoginModal(true);
  };

  // Handle successful registration
  const handleRegisterSuccess = (user) => {
    setShowRegisterModal(false);
    if (onLoginSuccess) {
      onLoginSuccess(user);
    }
  };

  return (
    <>
      {/* Main Navbar */}
      <nav className="navbar navbar-expand-lg py-2" 
           style={{ backgroundColor: "#FAF9F6", borderBottom: "2px solid #F5F5DC" }}>
        <div className="container position-relative">
          
          {/* Brand */}
          <div className="d-flex align-items-center">
            <img 
              src={assets.Logo}
              alt="Ceylon Suppliers" 
              style={{
                height: '58px',
                width: '58px',
                borderRadius: '8px',
                boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)"
              }}
              className="d-inline-block align-top me-2"
              onError={(e) => {
                e.target.style.display = 'none';
                e.target.nextSibling.style.display = 'block';
              }}
            />
            <h3 
              className="mb-0 fw-bold fs-3" 
              style={{ color: "#7B3F00", cursor: 'pointer' }}
              onClick={() => handleNavigation('/')}
            >
              Ceylon Suppliers
            </h3>
          </div>

          {/* Centered Navigation Links */}
          <div className="d-none d-lg-flex align-items-center position-absolute top-50 start-50 translate-middle">
            <div className="d-flex">
              <button 
                className="nav-link fw-semibold mx-3 px-2 border-0 bg-transparent"
                style={{ 
                  color: location.pathname === '/' ? "#005B96" : "#7B3F00", 
                  borderBottom: location.pathname === '/' ? "2px solid #FFD700" : "none",
                  cursor: 'pointer'
                }}
                onClick={() => handleNavigation('/')}
              >
                Home
              </button>
              <button 
                className="nav-link fw-semibold mx-3 px-2 border-0 bg-transparent"
                style={{ 
                  color: location.pathname === '/products' ? "#005B96" : "#7B3F00", 
                  borderBottom: location.pathname === '/products' ? "2px solid #FFD700" : "none",
                  cursor: 'pointer'
                }}
                onClick={() => handleNavigation('/products')}
              >
                Shop
              </button>
                <button 
                className="nav-link fw-semibold mx-3 px-2 border-0 bg-transparent"
                style={{ 
                  color: location.pathname === '/contact' ? "#005B96" : "#7B3F00", 
                  borderBottom: location.pathname === '/contact' ? "2px solid #FFD700" : "none",
                  cursor: 'pointer'
                }}
                onClick={() => handleNavigation('/contact')}
              >
                Contact Us
              </button>
                <button 
                className="nav-link fw-semibold mx-3 px-2 border-0 bg-transparent"
                style={{ 
                  color: location.pathname === '/about' ? "#005B96" : "#7B3F00", 
                  borderBottom: location.pathname === '/about' ? "2px solid #FFD700" : "none",
                  cursor: 'pointer'
                }}
                onClick={() => handleNavigation('/about')}
              >
               About Us
              </button>
            </div>
          </div>

          {/* Right side elements */}
          <div className="d-flex align-items-center">

            {/* Search */}
            <div className="d-none d-lg-flex align-items-center me-4" style={{ maxWidth: '280px' }}>
              <form onSubmit={handleSearch} className="input-group input-group-sm">
                <input 
                  type="text" 
                  className="form-control" 
                  placeholder="Search products..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{
                    borderColor: '#7B3F00',
                    fontSize: '0.85rem',
                    height: '36px',
                    backgroundColor: "#F5F5DC"
                  }}
                />
                <button 
                  className="btn" 
                  type="submit"
                  style={{
                    backgroundColor: "#005B96", 
                    color: 'white',
                    fontSize: '0.85rem',
                    height: '36px',
                    padding: '0 12px'
                  }}
                >
                  <i className="fas fa-search"></i>
                </button>
              </form>
            </div>

            {/* Icons and Login Button */}
            <div className="d-none d-lg-flex align-items-center">
              
              {/* Cart Icon with Count */}
              <div 
                className="position-relative mx-2 cursor-pointer" 
                onClick={() => handleNavigation('/cart')}
                style={{ cursor: 'pointer' }}
              >
                <i className="fas fa-shopping-cart fs-5" style={{ color: "#005B96" }}></i>
                {cartCount > 0 && (
                  <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill" 
                        style={{backgroundColor: '#7B3F00', fontSize: '0.6rem'}}>
                    {cartCount}
                  </span>
                )}
              </div>
              
              
              
              {/* User Dropdown for logged in users */}
              {isLoggedIn ? (
                <div className="dropdown ms-2">
                  <button 
                    className="btn dropdown-toggle d-flex align-items-center"
                    onClick={toggleUserDropdown}
                    style={{
                      backgroundColor: "#FFD700",
                      color: "#7B3F00",
                      padding: "5px 12px",
                      fontSize: "0.85rem",
                      border: "none"
                    }}
                  >
                    <i className="fas fa-user-circle me-1"></i>
                    My Account
                  </button>
                  {showUserDropdown && (
                    <div 
                      className="dropdown-menu show"
                      style={{
                        position: 'absolute',
                        right: 0,
                        left: 'auto',
                        backgroundColor: '#FAF9F6',
                        border: '1px solid #F5F5DC',
                        borderRadius: '4px',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                      }}
                    >
                      <button 
                        className="dropdown-item"
                        onClick={() => handleNavigation('/my-orders')}
                        style={{ color: '#7B3F00' }}
                      >
                        <i className="fas fa-box me-2"></i>My Orders
                      </button>
                      <button 
                        className="dropdown-item"
                        onClick={() => handleNavigation('/account')}
                        style={{ color: '#7B3F00' }}
                      >
                        <i className="fas fa-cog me-2"></i>Account Settings
                      </button>
                      <div className="dropdown-divider"></div>
                      <button 
                        className="dropdown-item"
                        onClick={handleLogout}
                        style={{ color: '#7B3F00' }}
                      >
                        <i className="fas fa-sign-out-alt me-2"></i>Logout
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <button 
                  className="btn btn-sm ms-2"
                  onClick={handleLoginClick}
                  style={{
                    backgroundColor: "#FFD700",
                    color: "#7B3F00",
                    padding: "5px 12px",
                    fontSize: "0.85rem",
                    border: "none"
                  }}
                >
                  <i className="fas fa-user me-1"></i>
                  Login
                </button>
              )}
            </div>

            {/* Mobile menu toggle button */}
            <button 
              className="navbar-toggler d-lg-none ms-2 border-0"
              type="button"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              style={{ outline: 'none', boxShadow: 'none' }}
            >
              <span className="navbar-toggler-icon"></span>
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {isMenuOpen && (
          <div className="d-lg-none container mt-2 pb-2" style={{ backgroundColor: "#FAF9F6" }}>
            <div className="row">
              <div className="col-12">

                {/* Mobile Search */}
                <form onSubmit={handleSearch} className="input-group input-group-sm mb-3">
                  <input 
                    type="text" 
                    className="form-control" 
                    placeholder="Search products..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    style={{
                      borderColor: '#7B3F00',
                      fontSize: '0.9rem',
                      backgroundColor: "#F5F5DC"
                    }}
                  />
                  <button 
                    className="btn" 
                    type="submit"
                    style={{
                      backgroundColor: "#005B96", 
                      color: 'white'
                    }}
                  >
                    <i className="fas fa-search"></i>
                  </button>
                </form>
                
                <div className="d-flex flex-column">
                  <button 
                    className="nav-link py-2 border-top text-start border-0 bg-transparent"
                    style={{ color: "#7B3F00" }}
                    onClick={() => handleNavigation('/')}
                  >
                    Home
                  </button>
                  <button 
                    className="nav-link py-2 border-top text-start border-0 bg-transparent"
                    style={{ color: "#7B3F00" }}
                    onClick={() => handleNavigation('/products')}
                  >
                    Shop
                  </button>
                  <button 
                    className="nav-link py-2 border-top text-start border-0 bg-transparent"
                    style={{ color: "#7B3F00" }}
                    onClick={() => {
                      if (location.pathname === '/') {
                        const contactSection = document.getElementById('contact-section');
                        if (contactSection) {
                          contactSection.scrollIntoView({ behavior: 'smooth' });
                          setIsMenuOpen(false);
                        }
                      } else {
                        navigate('/#contact-section');
                        setIsMenuOpen(false);
                      }
                    }}
                  >
                    Contact Us
                  </button>
                  
                  {/* Mobile Icons */}
                  <div className="d-flex justify-content-around py-3 border-top">
                    {/* Cart Icon with Count */}
                    <div 
                      className="position-relative cursor-pointer" 
                      onClick={() => handleNavigation('/cart')}
                      style={{ cursor: 'pointer' }}
                    >
                      <i className="fas fa-shopping-cart fs-5" style={{ color: "#005B96" }}></i>
                      {cartCount > 0 && (
                        <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill" 
                              style={{backgroundColor: '#7B3F00', fontSize: '0.6rem'}}>
                          {cartCount}
                        </span>
                      )}
                    </div>
                  </div>
                  
                  {isLoggedIn ? (
                    <>
                      <button 
                        className="nav-link py-2 border-top text-start border-0 bg-transparent"
                        style={{ color: "#7B3F00" }}
                        onClick={() => handleNavigation('/my-orders')}
                      >
                        <i className="fas fa-box me-2"></i>My Orders
                      </button>
                      <button 
                        className="nav-link py-2 border-top text-start border-0 bg-transparent"
                        style={{ color: "#7B3F00" }}
                        onClick={() => handleNavigation('/account')}
                      >
                        <i className="fas fa-cog me-2"></i>Account Settings
                      </button>
                      <button 
                        className="nav-link py-2 border-top text-start border-0 bg-transparent"
                        style={{ color: "#7B3F00" }}
                        onClick={handleLogout}
                      >
                        <i className="fas fa-sign-out-alt me-2"></i>Logout
                      </button>
                    </>
                  ) : (
                    <button 
                      className="btn btn-sm mt-2"
                      onClick={handleLoginClick}
                      style={{
                        backgroundColor: "#FFD700",
                        color: "#7B3F00",
                        border: "none"
                      }}
                    >
                      <i className="fas fa-user me-1"></i>
                      Login/Register
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Login Modal */}
      {showLoginModal && (
        <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content" style={{ borderRadius: '15px', overflow: 'hidden' }}>
              <div className="modal-header border-0 pb-0">
                <button 
                  type="button" 
                  className="btn-close" 
                  onClick={() => setShowLoginModal(false)}
                  aria-label="Close"
                ></button>
              </div>
              <div className="modal-body">
                <Login 
                  onLoginSuccess={handleLoginSuccess}
                  onShowRegister={showRegister}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Register Modal */}
      {showRegisterModal && (
        <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content" style={{ borderRadius: '15px', overflow: 'hidden' }}>
              <div className="modal-header border-0 pb-0">
                <button 
                  type="button" 
                  className="btn-close" 
                  onClick={() => setShowRegisterModal(false)}
                  aria-label="Close"
                ></button>
              </div>
              <div className="modal-body">
                <Register 
                  onRegisterSuccess={handleRegisterSuccess}
                  onShowLogin={showLogin}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
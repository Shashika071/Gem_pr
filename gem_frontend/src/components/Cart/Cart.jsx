import React, { useState } from 'react';

import Login from '../Login/Login';
import Register from '../Register/Register';
import { baseURL } from '../../utils/api';
import { useCart } from '../../App';
import { useNavigate } from 'react-router-dom';

const Cart = ({ onLoginSuccess, onRegisterSuccess }) => {
  const navigate = useNavigate();
  const { cartItems, removeFromCart, updateCartQuantity, clearCart } = useCart();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isLoginView, setIsLoginView] = useState(true);

  const calculateSubtotal = () => {
    return cartItems.reduce((total, item) => total + (item.sellingPrice * (item.cartQuantity || 1)), 0);
  };

  const calculateTotalItems = () => {
    return cartItems.reduce((total, item) => total + (item.cartQuantity || 1), 0);
  };

  const calculateTax = () => {
    return calculateSubtotal() * 0.1; // 10% tax
  };

  const calculateShipping = () => {
    return calculateSubtotal() > 50 ? 0 : 10; // Free shipping over $50
  };

  const calculateTotal = () => {
    return calculateSubtotal() + calculateTax() + calculateShipping();
  };

  const handleCheckout = () => {
    const token = localStorage.getItem('token');
    if (token) {
      navigate('/checkout');
    } else {
      setShowAuthModal(true);
    }
  };

  const handleLoginSuccess = (user) => {
    setShowAuthModal(false);
    if (onLoginSuccess) onLoginSuccess(user);
    navigate('/checkout');
  };

  const handleRegisterSuccess = (user) => {
    setShowAuthModal(false);
    if (onRegisterSuccess) onRegisterSuccess(user);
    navigate('/checkout');
  };

  const switchToRegister = () => {
    setIsLoginView(false);
  };

  const switchToLogin = () => {
    setIsLoginView(true);
  };

  if (cartItems.length === 0) {
    return (
      <>
        <style jsx>{`
          .empty-cart-container {
            background: linear-gradient(135deg, #FAF9F6 0%, #F5F5DC 100%);
            min-height: 80vh;
            padding: 1.5rem 0;
            display: flex;
            align-items: center;
          }

          .empty-cart-card {
            background: white;
            border-radius: 20px;
            box-shadow: 0 10px 35px rgba(0, 91, 150, 0.1);
            padding: 2.5rem 1.5rem;
            text-align: center;
            border: none;
            max-width: 500px;
            margin: 0 auto;
          }

          .empty-cart-icon {
            font-size: 4rem;
            color: #005B96;
            opacity: 0.3;
            margin-bottom: 1.5rem;
          }

          .empty-cart-title {
            color: #005B96;
            font-weight: 700;
            font-size: 1.8rem;
            margin-bottom: 0.8rem;
          }

          .empty-cart-message {
            color: #7B3F00;
            font-size: 1rem;
            margin-bottom: 2rem;
            line-height: 1.5;
          }

          .shop-now-button {
            background: linear-gradient(135deg, #FFD700 0%, #FF8C00 100%);
            border: none;
            border-radius: 15px;
            padding: 0.9rem 2rem;
            color: #7B3F00;
            font-weight: 600;
            font-size: 1rem;
            transition: all 0.3s ease;
            text-decoration: none;
            display: inline-flex;
            align-items: center;
            box-shadow: 0 6px 20px rgba(255, 215, 0, 0.25);
          }

          .shop-now-button:hover {
            transform: translateY(-3px);
            box-shadow: 0 12px 30px rgba(255, 215, 0, 0.35);
            color: #7B3F00;
          }
        `}</style>
        
        <div className="empty-cart-container">
          <div className="container">
            <div className="empty-cart-card">
              <i className="fas fa-shopping-cart empty-cart-icon"></i>
              <h2 className="empty-cart-title">Your Cart is Empty</h2>
              <p className="empty-cart-message">
                Discover our amazing collection of authentic Sri Lankan products and add some items to your cart.
              </p>
              <button 
                className="shop-now-button"
                onClick={() => navigate('/products')}
              >
                <i className="fas fa-arrow-right me-2"></i>
                Start Shopping
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <style jsx>{`
        .cart-container {
          background: linear-gradient(135deg, #FAF9F6 0%, #F5F5DC 100%);
          min-height: 80vh;
          padding: 1.5rem 0;
        }

        .cart-header {
          background: white;
          border-radius: 15px;
          box-shadow: 0 6px 25px rgba(0, 91, 150, 0.1);
          padding: 1.5rem;
          margin-bottom: 1.5rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .cart-title {
          color: #005B96;
          font-weight: 500;
          font-size: 1.6rem;
          margin: 0;
          display: flex;
          align-items: center;
        }

        .clear-cart-button {
          background: linear-gradient(135deg, #FF6B6B 0%, #DC3545 100%);
          border: none;
          border-radius: 10px;
          padding: 0.6rem 1.2rem;
          color: white;
          font-weight: 600;
          font-size: 0.9rem;
          transition: all 0.3s ease;
          box-shadow: 0 3px 12px rgba(220, 53, 69, 0.25);
        }

        .clear-cart-button:hover {
          transform: translateY(-2px);
          box-shadow: 0 5px 15px rgba(220, 53, 69, 0.35);
        }

        .cart-items-section {
          background: white;
          border-radius: 15px;
          box-shadow: 0 6px 25px rgba(0, 91, 150, 0.1);
          padding: 1.5rem;
          margin-bottom: 1.5rem;
        }

        .cart-item {
          background: #FAF9F6;
          border-radius: 12px;
          padding: 0.5rem;
          margin-bottom: 1.2rem;
          border: 2px solid #F5F5DC;
          transition: all 0.3s ease;
        }

        .cart-item:hover {
          border-color: #005B96;
          box-shadow: 0 3px 15px rgba(0, 91, 150, 0.1);
        }

        .cart-item:last-child {
          margin-bottom: 0;
        }

        .item-image {
          width: 70px;
          height: 70px;
          border-radius: 12px;
          border: 2px solid #F5F5DC;
          background-size: cover;
          background-position: center;
          background-repeat: no-repeat;
        }

        .item-details {
          flex: 1;
          padding-left: 1.2rem;
        }

        .item-name {
          color: #005B96;
          font-weight: 700;
          font-size: 1.1rem;
          margin-bottom: 0.4rem;
        }

        .item-category {
          color: #7B3F00;
          font-size: 0.85rem;
          margin-bottom: 0.4rem;
        }

        .item-price {
          color: #3A6B35;
          font-weight: 700;
          font-size: 1.1rem;
        }

        .quantity-controls {
          display: flex;
          align-items: center;
          background: white;
          border-radius: 20px;
          padding: 0.4rem;
          box-shadow: 0 2px 8px rgba(0, 91, 150, 0.1);
        }

        .quantity-button {
          background: #005B96;
          color: white;
          border: none;
          border-radius: 50%;
          width: 32px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 600;
          font-size: 0.9rem;
          transition: all 0.3s ease;
        }

        .quantity-button:hover {
          background: #004080;
          transform: scale(1.05);
        }

        .quantity-display {
          padding: 0 1rem;
          font-weight: 600;
          color: #005B96;
          font-size: 0.95rem;
          min-width: 45px;
          text-align: center;
        }

        .remove-button {
          background: #FF6B6B;
          color: white;
          border: none;
          border-radius: 10px;
          padding: 0.6rem 0.8rem;
          font-size: 1rem;
          transition: all 0.3s ease;
          box-shadow: 0 2px 8px rgba(255, 107, 107, 0.25);
        }

        .remove-button:hover {
          background: #FF5252;
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(255, 107, 107, 0.35);
        }

        .order-summary-card {
          background: white;
          border-radius: 15px;
          box-shadow: 0 6px 25px rgba(0, 91, 150, 0.1);
          overflow: hidden;
          position: sticky;
          top: 1.5rem;
        }

        .summary-header {
          background: linear-gradient(135deg, #005B96 0%, #3A6B35 100%);
          color: white;
          padding: 1.2rem;
          font-weight: 700;
          font-size: 1.1rem;
        }

        .summary-body {
          padding: 1.5rem;
        }

        .summary-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 0.8rem;
          padding-bottom: 0.4rem;
          border-bottom: 1px solid #F5F5DC;
        }

        .summary-row:last-of-type {
          border-bottom: none;
          margin-bottom: 0;
        }

        .summary-label {
          color: #7B3F00;
          font-weight: 500;
          font-size: 0.9rem;
        }

        .summary-value {
          color: #005B96;
          font-weight: 600;
          font-size: 0.9rem;
        }

        .total-row {
          background: #F5F5DC;
          padding: 0.8rem;
          border-radius: 10px;
          margin: 1.2rem 0;
        }

        .total-row .summary-label,
        .total-row .summary-value {
          color: #005B96;
          font-weight: 700;
          font-size: 1.1rem;
        }

        .free-shipping-badge {
          background: linear-gradient(135deg, #3A6B35 0%, #28A745 100%);
          color: white;
          padding: 0.25rem 0.8rem;
          border-radius: 15px;
          font-size: 0.75rem;
          font-weight: 600;
          display: inline-block;
          margin-left: 0.4rem;
        }

        .checkout-button {
          background: linear-gradient(135deg, #005B96 0%, #3A6B35 100%);
          border: none;
          border-radius: 12px;
          padding: 1rem;
          color: white;
          font-weight: 600;
          font-size: 1rem;
          width: 100%;
          margin-bottom: 0.8rem;
          transition: all 0.3s ease;
          box-shadow: 0 5px 15px rgba(0, 91, 150, 0.25);
        }

        .checkout-button:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(0, 91, 150, 0.35);
        }

        .continue-shopping-button {
          background: transparent;
          border: 2px solid #FFD700;
          border-radius: 12px;
          padding: 0.8rem;
          color: #7B3F00;
          font-weight: 600;
          font-size: 0.95rem;
          width: 100%;
          transition: all 0.3s ease;
        }

        .continue-shopping-button:hover {
          background: #FFD700;
          transform: translateY(-2px);
          box-shadow: 0 5px 15px rgba(255, 215, 0, 0.25);
        }

        .auth-modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(0, 0, 0, 0.6);
          display: flex;
          justify-content: center;
          align-items: center;
          z-index: 1050;
          backdrop-filter: blur(5px);
        }

        .auth-modal-content {
          background: white;
          border-radius: 15px;
          padding: 1.5rem;
          width: 90%;
          max-width: 450px;
          max-height: 85vh;
          overflow-y: auto;
          box-shadow: 0 15px 45px rgba(0, 91, 150, 0.25);
          animation: modalSlideIn 0.3s ease-out;
        }

        @keyframes modalSlideIn {
          from {
            transform: translateY(-40px);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }

        .modal-close-button {
          background: none;
          border: none;
          font-size: 1.5rem;
          cursor: pointer;
          color: #005B96;
          float: right;
          margin-bottom: 0.8rem;
          transition: all 0.3s ease;
        }

        .modal-close-button:hover {
          color: #FF6B6B;
          transform: rotate(90deg);
        }

        .savings-badge {
          background: linear-gradient(135deg, #FFD700 0%, #FF8C00 100%);
          color: #7B3F00;
          padding: 0.4rem 0.8rem;
          border-radius: 15px;
          font-size: 0.8rem;
          font-weight: 600;
          display: inline-block;
          margin-top: 0.8rem;
          box-shadow: 0 2px 8px rgba(255, 215, 0, 0.25);
        }

        .section-title {
          color: #005B96;
          font-weight: 700;
          font-size: 1.2rem;
          margin-bottom: 1rem;
        }

        .security-banner {
          background: white; 
          border-radius: 12px; 
          padding: 0.8rem;
          text-align: center;
          box-shadow: 0 3px 15px rgba(0, 91, 150, 0.1);
          margin-top: 1rem;
        }

        @media (max-width: 768px) {
          .cart-header {
            flex-direction: column;
            gap: 0.8rem;
            text-align: center;
          }

          .cart-title {
            font-size: 1.5rem;
          }

          .cart-item {
            padding: 1rem;
          }

          .item-image {
            width: 70px;
            height: 70px;
          }

          .item-details {
            padding-left: 0.8rem;
          }

          .item-name {
            font-size: 1rem;
          }

          .quantity-controls {
            margin: 0.8rem 0;
          }

          .summary-body {
            padding: 1rem;
          }

          .summary-header {
            padding: 1rem;
            font-size: 1rem;
          }
        }
      `}</style>

      <div className="cart-container">
        <div className="container">
          <div className="cart-header">
            <h1 className="cart-title">
              <i className="fas fa-shopping-cart me-2"></i>
              Shopping Cart ({calculateTotalItems()} items)
            </h1>
            <button 
              className="clear-cart-button"
              onClick={clearCart}
            >
              <i className="fas fa-trash-alt me-1"></i>
              Clear Cart
            </button>
          </div>
          
          <div className="row">
            <div className="col-lg-8">
              <div className="cart-items-section">
                <h3 className="section-title">
                  <i className="fas fa-list me-2"></i>
                  Your Items
                </h3>
                
                {cartItems.map(item => {
                  const imageUrl = item.image 
                    ? `${baseURL}${item.image.replace(/\\/g, '/')}`
                    : null;
                  
                  return (
                    <div key={item._id} className="cart-item">
                      <div className="row align-items-center">
                        <div className="col-md-3 col-sm-4">
                          <div 
                            className="item-image"
                            style={{
                              backgroundImage: imageUrl
                                ? `url(${imageUrl})` 
                                : 'linear-gradient(135deg, #F5F5DC, #FAF9F6)'
                            }}
                          ></div>
                        </div>
                        
                        <div className="col-md-4 col-sm-8">
                          <div className="item-details">
                            <h4 className="item-name">{item.name}</h4>
                            <p className="item-category">
                              <i className="fas fa-tag me-1"></i>
                              {item.category?.name || 'Uncategorized'}
                            </p>
                            <div className="item-price">
                              £{item.sellingPrice.toFixed(2)}
                            </div>
                          </div>
                        </div>
                        
                        <div className="col-md-3 col-sm-6">
                          <div className="quantity-controls">
                            <button 
                              className="quantity-button"
                              onClick={() => updateCartQuantity(item._id, (item.cartQuantity || 1) - 1)}
                              disabled={(item.cartQuantity || 1) <= 1}
                            >
                              <i className="fas fa-minus"></i>
                            </button>
                            <div className="quantity-display">{item.cartQuantity || 1}</div>
                            <button 
                              className="quantity-button"
                              onClick={() => updateCartQuantity(item._id, (item.cartQuantity || 1) + 1)}
                            >
                              <i className="fas fa-plus"></i>
                            </button>
                          </div>
                        </div>
                        
                        <div className="col-md-2 col-sm-6 text-end">
                          <button 
                            className="remove-button"
                            onClick={() => removeFromCart(item._id)}
                            title="Remove item"
                          >
                            <i className="fas fa-times"></i>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            
            <div className="col-lg-4">
              <div className="order-summary-card">
                <div className="summary-header">
                  <i className="fas fa-receipt me-2"></i>
                  Order Summary
                </div>
                
                <div className="summary-body">
                  <div className="summary-row">
                    <span className="summary-label">
                      Items ({calculateTotalItems()}):
                    </span>
                    <span className="summary-value">
                      £{calculateSubtotal().toFixed(2)}
                    </span>
                  </div>
                  
                  <div className="summary-row">
                    <span className="summary-label">Shipping:</span>
                    <span className="summary-value">
                      {calculateShipping() === 0 ? (
                        <>
                          FREE
                          <span className="free-shipping-badge">
                            <i className="fas fa-truck me-1"></i>
                            Free!
                          </span>
                        </>
                      ) : (
                        `£${calculateShipping().toFixed(2)}`
                      )}
                    </span>
                  </div>
                  
                  <div className="summary-row">
                    <span className="summary-label">Tax (10%):</span>
                    <span className="summary-value">
                      £{calculateTax().toFixed(2)}
                    </span>
                  </div>
                  
                  <div className="total-row">
                    <div className="summary-row">
                      <span className="summary-label">Total:</span>
                      <span className="summary-value">
                        £{calculateTotal().toFixed(2)}
                      </span>
                    </div>
                  </div>

                  {calculateSubtotal() < 50 && (
                    <div className="savings-badge">
                      <i className="fas fa-info-circle me-1"></i>
                      Add £{(50 - calculateSubtotal()).toFixed(2)} more for FREE shipping!
                    </div>
                  )}
                  
                  <button 
                    className="checkout-button"
                    onClick={handleCheckout}
                  >
                    <i className="fas fa-lock me-2"></i>
                    Secure Checkout
                  </button>
                  
                  <button 
                    className="continue-shopping-button"
                    onClick={() => navigate('/products')}
                  >
                    <i className="fas fa-arrow-left me-2"></i>
                    Continue Shopping
                  </button>
                </div>
              </div>

              <div className="security-banner">
                <div style={{ color: '#3A6B35', marginBottom: '0.4rem', fontSize: '0.9rem' }}>
                  <i className="fas fa-shield-alt me-1"></i>
                  <strong>Secure Shopping</strong>
                </div>
                <small style={{ color: '#7B3F00', fontSize: '0.8rem' }}>
                  SSL encrypted • Safe payments • 30-day returns
                </small>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Authentication Modal */}
      {showAuthModal && (
        <div 
          className="auth-modal-overlay"
          onClick={() => setShowAuthModal(false)}
        >
          <div 
            className="auth-modal-content"
            onClick={(e) => e.stopPropagation()}
          >
            <button 
              className="modal-close-button"
              onClick={() => setShowAuthModal(false)}
            >
              <i className="fas fa-times"></i>
            </button>
            
            <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
              <h4 style={{ color: '#005B96', fontWeight: '700', fontSize: '1.3rem' }}>
                {isLoginView ? 'Login to Continue' : 'Create Account'}
              </h4>
              <p style={{ color: '#7B3F00', fontSize: '0.9rem' }}>
                {isLoginView ? 
                  'Please login to proceed with your checkout' : 
                  'Create an account to complete your purchase'
                }
              </p>
            </div>
            
            {isLoginView ? (
              <Login 
                onLoginSuccess={handleLoginSuccess}
                onShowRegister={switchToRegister}
              />
            ) : (
              <Register 
                onRegisterSuccess={handleRegisterSuccess}
                onShowLogin={switchToLogin}
              />
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default Cart;
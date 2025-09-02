// components/Checkout/Checkout.jsx

import React, { useState } from 'react';

import { api } from '../../utils/api';
import { useCart } from '../../App';
import { useNavigate } from 'react-router-dom';

const Checkout = () => {
  const navigate = useNavigate();
  const { cartItems, handleCheckout, clearCart, cartCount } = useCart();
  const [isProcessing, setIsProcessing] = useState(false);
  const [deliveryDetails, setDeliveryDetails] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    postalCode: '',
    country: '',
    deliveryInstructions: ''
  });
  const [paymentMethod, setPaymentMethod] = useState('card');
  
  // Credit Card Details
  const [cardDetails, setCardDetails] = useState({
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    cardholderName: ''
  });
  
  // Bank Transfer Details
  const [bankDetails, setBankDetails] = useState({
    accountHolder: '',
    accountNumber: '',
    bankName: '',
    routingNumber: '',
    reference: ''
  });

  const calculateTotals = () => {
    const subtotal = cartItems.reduce((sum, item) => sum + (item.sellingPrice * (item.cartQuantity || 1)), 0);
    const tax = subtotal * 0.1; // 10% tax
    const shippingCost = subtotal > 50 ? 0 : 10; // Free shipping over $50
    const total = subtotal + tax + shippingCost;
    
    return { subtotal, tax, shippingCost, total };
  };

  const handleInputChange = (e) => {
    setDeliveryDetails({
      ...deliveryDetails,
      [e.target.name]: e.target.value
    });
  };

  const handleCardInputChange = (e) => {
    setCardDetails({
      ...cardDetails,
      [e.target.name]: e.target.value
    });
  };

  const handleBankInputChange = (e) => {
    setBankDetails({
      ...bankDetails,
      [e.target.name]: e.target.value
    });
  };

  // Format card number with spaces
  const formatCardNumber = (value) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = matches && matches[0] || '';
    const parts = [];
    
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    
    return parts.length ? parts.join(' ') : value;
  };

  // Format expiry date
  const formatExpiryDate = (value) => {
    const v = value.replace(/\D/g, '').substring(0, 4);
    if (v.length >= 3) {
      return `${v.substring(0, 2)}/${v.substring(2)}`;
    }
    return v;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsProcessing(true);

    try {
      const { subtotal, tax, shippingCost, total } = calculateTotals();
      
      const orderData = {
        items: cartItems.map(item => ({
          productId: item._id,
          name: item.name,
          quantity: item.cartQuantity || 1,
          price: item.sellingPrice,
          total: item.sellingPrice * (item.cartQuantity || 1)
        })),
        delivery: deliveryDetails,
        payment: {
          method: paymentMethod,
          amount: total,
          currency: 'USD'
        },
        subtotal,
        tax,
        shippingCost,
        total,
        notes: deliveryDetails.deliveryInstructions
      };

      const response = await api.post('/orders', orderData);
      
      if (response.data.success) {
        // Process payment based on method
        if (paymentMethod === 'card') {
          await processCardPayment(response.data.data);
        } else if (paymentMethod === 'bank_transfer') {
          await processBankTransfer(response.data.data);
        } else if (paymentMethod === 'cash_on_delivery') {
          await processCashOnDelivery(response.data.data);
        }
        navigate('/my-orders');
        clearCart();
        alert('Order placed successfully! Check your email for confirmation.');
      } else {
        throw new Error(response.data.message);
      }
    } catch (error) {
      console.error('Checkout error:', error);
      alert('Error placing order. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const processCardPayment = async (order) => {
    try {
      
      if (!cardDetails.cardNumber || !cardDetails.expiryDate || !cardDetails.cvv || !cardDetails.cardholderName) {
        throw new Error('Please fill in all card details');
      }

      // Simulate payment processing
      const paymentResponse = await api.put(`/orders/${order._id}/payment`, {
        status: 'completed',
        transactionId: 'card_txn_' + Date.now(),
        paymentDetails: {
          last4: cardDetails.cardNumber.slice(-4),
          cardType: 'visa'  
        }
      });
      
      return paymentResponse.data.success;
    } catch (error) {
      console.error('Card payment error:', error);
      throw error;
    }
  };

  const processBankTransfer = async (order) => {
    try {
      // Validate bank details
      if (!bankDetails.accountHolder || !bankDetails.accountNumber || !bankDetails.bankName) {
        throw new Error('Please fill in all bank details');
      }

      // For bank transfer, payment status remains pending until manual verification
      const paymentResponse = await api.put(`/orders/${order._id}/payment`, {
        status: 'pending',
        transactionId: 'bank_ref_' + Date.now(),
        paymentDetails: bankDetails
      });
      
      alert('Bank transfer details received. Your order will be processed once payment is confirmed.');
      return paymentResponse.data.success;
    } catch (error) {
      console.error('Bank transfer error:', error);
      throw error;
    }
  };

  const processCashOnDelivery = async (order) => {
    try {
      // For cash on delivery, payment status remains pending
      const paymentResponse = await api.put(`/orders/${order._id}/payment`, {
        status: 'pending',
        transactionId: 'cod_' + Date.now()
      });
      
      alert('Order placed successfully! Please have cash ready for delivery.');
      return paymentResponse.data.success;
    } catch (error) {
      console.error('Cash on delivery error:', error);
      throw error;
    }
  };

  const renderPaymentForm = () => {
    switch (paymentMethod) {
      case 'card':
        return (
          <div className="payment-section">
            <div className="payment-header">
              <i className="fas fa-credit-card me-2" style={{ color: '#005B96' }}></i>
              <span className="payment-title">Credit/Debit Card Details</span>
            </div>
            
            <div className="row g-3 mt-2">
              <div className="col-12">
                <label className="form-label fw-semibold">Cardholder Name *</label>
                <input
                  type="text"
                  className="form-control checkout-input"
                  name="cardholderName"
                  value={cardDetails.cardholderName}
                  onChange={handleCardInputChange}
                  placeholder="Enter cardholder name"
                  required
                />
              </div>

              <div className="col-12">
                <label className="form-label fw-semibold">Card Number *</label>
                <input
                  type="text"
                  className="form-control checkout-input"
                  name="cardNumber"
                  value={formatCardNumber(cardDetails.cardNumber)}
                  onChange={(e) => {
                    setCardDetails({
                      ...cardDetails,
                      cardNumber: formatCardNumber(e.target.value)
                    });
                  }}
                  placeholder="1234 5678 9012 3456"
                  maxLength="19"
                  required
                />
              </div>

              <div className="col-6">
                <label className="form-label fw-semibold">Expiry Date *</label>
                <input
                  type="text"
                  className="form-control checkout-input"
                  name="expiryDate"
                  value={formatExpiryDate(cardDetails.expiryDate)}
                  onChange={(e) => {
                    setCardDetails({
                      ...cardDetails,
                      expiryDate: formatExpiryDate(e.target.value)
                    });
                  }}
                  placeholder="MM/YY"
                  maxLength="5"
                  required
                />
              </div>
              <div className="col-6">
                <label className="form-label fw-semibold">CVV *</label>
                <input
                  type="text"
                  className="form-control checkout-input"
                  name="cvv"
                  value={cardDetails.cvv}
                  onChange={handleCardInputChange}
                  placeholder="123"
                  maxLength="4"
                  required
                />
              </div>
            </div>

            <div className="security-notice">
              <i className="fas fa-shield-alt me-2"></i>
              <span>Your payment details are secure and encrypted</span>
            </div>
          </div>
        );

      case 'bank_transfer':
        return (
          <div className="payment-section">
            <div className="payment-header">
              <i className="fas fa-university me-2" style={{ color: '#005B96' }}></i>
              <span className="payment-title">Bank Transfer Details</span>
            </div>
            
            <div className="row g-3 mt-2">
              <div className="col-12">
                <label className="form-label fw-semibold">Account Holder Name *</label>
                <input
                  type="text"
                  className="form-control checkout-input"
                  name="accountHolder"
                  value={bankDetails.accountHolder}
                  onChange={handleBankInputChange}
                  placeholder="Enter account holder name"
                  required
                />
              </div>

              <div className="col-12">
                <label className="form-label fw-semibold">Account Number *</label>
                <input
                  type="text"
                  className="form-control checkout-input"
                  name="accountNumber"
                  value={bankDetails.accountNumber}
                  onChange={handleBankInputChange}
                  placeholder="Enter account number"
                  required
                />
              </div>

              <div className="col-12">
                <label className="form-label fw-semibold">Bank Name *</label>
                <input
                  type="text"
                  className="form-control checkout-input"
                  name="bankName"
                  value={bankDetails.bankName}
                  onChange={handleBankInputChange}
                  placeholder="Enter bank name"
                  required
                />
              </div>

              <div className="col-12">
                <label className="form-label fw-semibold">Routing Number</label>
                <input
                  type="text"
                  className="form-control checkout-input"
                  name="routingNumber"
                  value={bankDetails.routingNumber}
                  onChange={handleBankInputChange}
                  placeholder="Enter routing number (optional)"
                />
              </div>

              <div className="col-12">
                <label className="form-label fw-semibold">Payment Reference</label>
                <input
                  type="text"
                  className="form-control checkout-input"
                  name="reference"
                  value={bankDetails.reference}
                  onChange={handleBankInputChange}
                  placeholder="Enter payment reference (optional)"
                />
              </div>
            </div>

            <div className="bank-notice">
              <i className="fas fa-info-circle me-2"></i>
              <span>Transfer the exact amount to our bank account. Your order will be processed once payment is confirmed.</span>
            </div>
          </div>
        );

      case 'cash_on_delivery':
        return (
          <div className="payment-section">
            <div className="payment-header">
              <i className="fas fa-money-bill-wave me-2" style={{ color: '#3A6B35' }}></i>
              <span className="payment-title">Cash on Delivery</span>
            </div>
            
            <div className="cod-info">
              <div className="cod-details">
                <p className="mb-2">
                  <i className="fas fa-truck me-2" style={{ color: '#3A6B35' }}></i>
                  Pay with cash when your order is delivered
                </p>
                <p className="mb-0 fw-bold" style={{ color: '#7B3F00' }}>
                  Please have the exact amount ready: ${calculateTotals().total.toFixed(2)}
                </p>
              </div>
            </div>
          </div>
        );

      default:
        return (
          <div className="payment-section">
            <div className="payment-placeholder">
              <i className="fas fa-credit-card mb-3" style={{ fontSize: '2rem', color: '#005B96' }}></i>
              <p>Please select a payment method to continue</p>
            </div>
          </div>
        );
    }
  };

  if (cartCount === 0) {
    return (
      <div className="container mt-5">
        <div className="empty-cart-container">
          <div className="empty-cart-content">
            <i className="fas fa-shopping-cart empty-cart-icon"></i>
            <h3 className="mt-3 mb-2">Your cart is empty</h3>
            <p className="text-muted">Please add some items to your cart before checkout</p>
            <button className="btn btn-primary mt-3" onClick={() => window.history.back()}>
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  const { subtotal, tax, shippingCost, total } = calculateTotals();

  return (
    <>
      <style jsx>{`
        .checkout-container {
          background: linear-gradient(135deg, #FAF9F6 0%, #F5F5DC 100%);
          min-height: 100vh;
          padding: 2rem 0;
        }

        .checkout-header {
          text-align: center;
          margin-bottom: 3rem;
          padding: 2rem 0;
          background: white;
          border-radius: 15px;
          box-shadow: 0 4px 20px rgba(0, 91, 150, 0.1);
        }

        .checkout-title {
          color: #005B96;
          font-weight: 700;
          font-size: 2.5rem;
          margin-bottom: 0.5rem;
        }

        .checkout-subtitle {
          color: #7B3F00;
          font-size: 1.1rem;
        }

        .checkout-card {
          background: white;
          border-radius: 20px;
          box-shadow: 0 8px 30px rgba(0, 91, 150, 0.1);
          border: none;
          overflow: hidden;
          margin-bottom: 2rem;
        }

        .card-header-custom {
          background: linear-gradient(135deg, #005B96 0%, #3A6B35 100%);
          color: white;
          padding: 1.5rem;
          border: none;
          font-weight: 600;
          font-size: 1.2rem;
        }

        .card-body-custom {
          padding: 2rem;
        }

        .checkout-input {
          border: 2px solid #F5F5DC;
          border-radius: 10px;
          padding: 0.75rem 1rem;
          font-size: 1rem;
          transition: all 0.3s ease;
          background: #FAF9F6;
        }

        .checkout-input:focus {
          border-color: #005B96;
          background: white;
          box-shadow: 0 0 0 0.2rem rgba(0, 91, 150, 0.1);
        }

        .checkout-select {
          border: 2px solid #F5F5DC;
          border-radius: 10px;
          padding: 0.75rem 1rem;
          font-size: 1rem;
          background: #FAF9F6;
          transition: all 0.3s ease;
        }

        .checkout-select:focus {
          border-color: #005B96;
          background: white;
          box-shadow: 0 0 0 0.2rem rgba(0, 91, 150, 0.1);
        }

        .form-label {
          color: #7B3F00;
          font-weight: 600;
          margin-bottom: 0.5rem;
        }

        .section-divider {
          border: none;
          height: 2px;
          background: linear-gradient(90deg, #FFD700, #3A6B35);
          margin: 2rem 0;
          border-radius: 2px;
        }

        .payment-method-selector {
          background: #F5F5DC;
          padding: 1.5rem;
          border-radius: 15px;
          margin-bottom: 1.5rem;
        }

        .payment-section {
          background: #FAF9F6;
          padding: 1.5rem;
          border-radius: 15px;
          border: 2px solid #F5F5DC;
        }

        .payment-header {
          display: flex;
          align-items: center;
          margin-bottom: 1rem;
          padding-bottom: 0.5rem;
          border-bottom: 2px solid #F5F5DC;
        }

        .payment-title {
          font-weight: 600;
          font-size: 1.1rem;
          color: #005B96;
        }

        .security-notice {
          background: #E8F5E8;
          color: #3A6B35;
          padding: 1rem;
          border-radius: 10px;
          margin-top: 1rem;
          border-left: 4px solid #3A6B35;
        }

        .bank-notice {
          background: #FFF8E1;
          color: #7B3F00;
          padding: 1rem;
          border-radius: 10px;
          margin-top: 1rem;
          border-left: 4px solid #FFD700;
        }

        .cod-info {
          background: #E8F5E8;
          border-radius: 15px;
          padding: 1.5rem;
          margin-top: 1rem;
          border: 2px solid #3A6B35;
        }

        .cod-details p {
          color: #3A6B35;
          font-size: 1rem;
        }

        .payment-placeholder {
          text-align: center;
          padding: 2rem;
          color: #7B3F00;
        }

        .checkout-button {
          background: linear-gradient(135deg, #005B96 0%, #3A6B35 100%);
          border: none;
          border-radius: 15px;
          padding: 1rem 2rem;
          font-size: 1.2rem;
          font-weight: 600;
          color: white;
          transition: all 0.3s ease;
          box-shadow: 0 4px 15px rgba(0, 91, 150, 0.3);
        }

        .checkout-button:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(0, 91, 150, 0.4);
          background: linear-gradient(135deg, #004080 0%, #2E5A2E 100%);
        }

        .checkout-button:disabled {
          transform: none;
          opacity: 0.7;
        }

        .order-summary {
          position: sticky;
          top: 2rem;
        }

        .summary-item {
          display: flex;
          justify-content: between;
          align-items: center;
          padding: 0.75rem 0;
          border-bottom: 1px solid #F5F5DC;
        }

        .summary-item:last-child {
          border-bottom: none;
        }

        .item-details {
          flex: 1;
        }

        .item-name {
          font-weight: 500;
          color: #7B3F00;
          margin-bottom: 0.25rem;
        }

        .item-quantity {
          color: #005B96;
          font-size: 0.9rem;
        }

        .item-price {
          font-weight: 600;
          color: #005B96;
        }

        .total-section {
          background: #F5F5DC;
          padding: 1.5rem;
          border-radius: 15px;
          margin-top: 1rem;
        }

        .total-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 0.5rem;
        }

        .total-row:last-child {
          margin-bottom: 0;
          padding-top: 1rem;
          border-top: 2px solid #005B96;
          font-size: 1.25rem;
          font-weight: 700;
          color: #005B96;
        }

        .shipping-free {
          color: #3A6B35;
          font-weight: 600;
        }

        .payment-info-card {
          background: linear-gradient(135deg, #FFD700 0%, #FF8C00 100%);
          color: #7B3F00;
          border-radius: 15px;
          padding: 1.5rem;
          margin-top: 1rem;
          border: none;
        }

        .payment-info-title {
          font-weight: 600;
          margin-bottom: 0.5rem;
        }

        .empty-cart-container {
          display: flex;
          justify-content: center;
          align-items: center;
          min-height: 60vh;
        }

        .empty-cart-content {
          text-align: center;
          padding: 3rem;
          background: white;
          border-radius: 20px;
          box-shadow: 0 8px 30px rgba(0, 91, 150, 0.1);
        }

        .empty-cart-icon {
          font-size: 4rem;
          color: #005B96;
          opacity: 0.5;
        }

        @media (max-width: 768px) {
          .checkout-title {
            font-size: 2rem;
          }
          
          .card-body-custom {
            padding: 1rem;
          }
          
          .order-summary {
            position: static;
            margin-top: 2rem;
          }
        }
      `}</style>

      <div className="checkout-container">
        <div className="container">
           

          <div className="row">
            <div className="col-lg-8">
              <div className="checkout-card">
                <div className="card-header-custom">
                  <i className="fas fa-truck me-2"></i>
                  Delivery Information
                </div>
                <div className="card-body-custom">
                  <form onSubmit={handleSubmit}>
                    <div className="row g-3">
                      <div className="col-md-6">
                        <label className="form-label">First Name *</label>
                        <input
                          type="text"
                          className="form-control checkout-input"
                          name="firstName"
                          value={deliveryDetails.firstName}
                          onChange={handleInputChange}
                          placeholder="Enter first name"
                          required
                        />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label">Last Name *</label>
                        <input
                          type="text"
                          className="form-control checkout-input"
                          name="lastName"
                          value={deliveryDetails.lastName}
                          onChange={handleInputChange}
                          placeholder="Enter last name"
                          required
                        />
                      </div>
                    </div>

                    <div className="row g-3 mt-2">
                      <div className="col-md-6">
                        <label className="form-label">Email Address *</label>
                        <input
                          type="email"
                          className="form-control checkout-input"
                          name="email"
                          value={deliveryDetails.email}
                          onChange={handleInputChange}
                          placeholder="Enter email address"
                          required
                        />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label">Phone Number *</label>
                        <input
                          type="tel"
                          className="form-control checkout-input"
                          name="phone"
                          value={deliveryDetails.phone}
                          onChange={handleInputChange}
                          placeholder="Enter phone number"
                          required
                        />
                      </div>
                    </div>

                    <div className="mt-3">
                      <label className="form-label">Street Address *</label>
                      <input
                        type="text"
                        className="form-control checkout-input"
                        name="address"
                        value={deliveryDetails.address}
                        onChange={handleInputChange}
                        placeholder="Enter street address"
                        required
                      />
                    </div>

                    <div className="row g-3 mt-2">
                      <div className="col-md-6">
                        <label className="form-label">City *</label>
                        <input
                          type="text"
                          className="form-control checkout-input"
                          name="city"
                          value={deliveryDetails.city}
                          onChange={handleInputChange}
                          placeholder="Enter city"
                          required
                        />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label">Postal Code *</label>
                        <input
                          type="text"
                          className="form-control checkout-input"
                          name="postalCode"
                          value={deliveryDetails.postalCode}
                          onChange={handleInputChange}
                          placeholder="Enter postal code"
                          required
                        />
                      </div>
                    </div>

                    <div className="mt-3">
                      <label className="form-label">Country *</label>
                      <input
                        type="text"
                        className="form-control checkout-input"
                        name="country"
                        value={deliveryDetails.country}
                        onChange={handleInputChange}
                        placeholder="Enter country"
                        required
                      />
                    </div>

                    <div className="mt-3">
                      <label className="form-label">Delivery Instructions</label>
                      <textarea
                        className="form-control checkout-input"
                        name="deliveryInstructions"
                        value={deliveryDetails.deliveryInstructions}
                        onChange={handleInputChange}
                        rows="3"
                        placeholder="Any special delivery instructions (optional)"
                      />
                    </div>

                    <hr className="section-divider" />

                    <div className="payment-method-selector">
                      <label className="form-label">
                        <i className="fas fa-credit-card me-2"></i>
                        Payment Method *
                      </label>
                      <select
                        className="form-select checkout-select"
                        value={paymentMethod}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        required
                      >
                        <option value="card">💳 Credit/Debit Card</option>
                        <option value="bank_transfer">🏦 Bank Transfer</option>
                        <option value="cash_on_delivery">💰 Cash on Delivery</option>
                      </select>
                    </div>

                    {renderPaymentForm()}

                    <hr className="section-divider" />

                    <button
                      type="submit"
                      className="btn checkout-button w-100"
                      disabled={isProcessing}
                    >
                      {isProcessing ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                          Processing Your Order...
                        </>
                      ) : (
                        <>
                          <i className="fas fa-lock me-2"></i>
                          Complete Order - £{total.toFixed(2)}
                        </>
                      )}
                    </button>
                  </form>
                </div>
              </div>
            </div>

            <div className="col-lg-4">
              <div className="order-summary">
                <div className="checkout-card">
                  <div className="card-header-custom">
                    <i className="fas fa-receipt me-2"></i>
                    Order Summary ({cartCount} items)
                  </div>
                  <div className="card-body-custom">
                    {cartItems.map(item => (
                      <div key={item._id} className="summary-item">
                        <div className="item-details">
                          <div className="item-name">{item.name}</div>
                          <div className="item-quantity">Qty: {item.cartQuantity || 1}</div>
                        </div>
                        <div className="item-price">
                          £{(item.sellingPrice * (item.cartQuantity || 1)).toFixed(2)}
                        </div>
                      </div>
                    ))}
                    
                    <div className="total-section">
                      <div className="total-row">
                        <span>Subtotal</span>
                        <span>£{subtotal.toFixed(2)}</span>
                      </div>
                      <div className="total-row">
                        <span>Tax (10%)</span>
                        <span>£{tax.toFixed(2)}</span>
                      </div>
                      <div className="total-row">
                        <span>Shipping</span>
                        <span className={shippingCost === 0 ? 'shipping-free' : ''}>
                          {shippingCost === 0 ? 'FREE' : `£${shippingCost.toFixed(2)}`}
                        </span>
                      </div>
                      <div className="total-row">
                        <span>Total</span>
                        <span>£{total.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="payment-info-card">
                  <div className="payment-info-title">
                    <i className="fas fa-info-circle me-2"></i>
                    Payment Information
                  </div>
                  <div>
                    {paymentMethod === 'card' && (
                      <>
                        <i className="fas fa-credit-card me-2"></i>
                        Your card will be charged immediately upon order confirmation.
                      </>
                    )}
                    {paymentMethod === 'bank_transfer' && (
                      <>
                        <i className="fas fa-university me-2"></i>
                        You will receive detailed bank transfer instructions after order confirmation.
                      </>
                    )}
                    {paymentMethod === 'cash_on_delivery' && (
                      <>
                        <i className="fas fa-truck me-2"></i>
                        Pay with cash when your order arrives at your doorstep.
                      </>
                    )}
                  </div>
                </div>

                <div className="checkout-card mt-3">
                  <div className="card-body-custom">
                    <div className="d-flex align-items-center mb-3">
                      <i className="fas fa-shield-alt me-2" style={{ color: '#3A6B35', fontSize: '1.5rem' }}></i>
                      <div>
                        <div className="fw-bold" style={{ color: '#005B96' }}>Secure Checkout</div>
                        <small className="text-muted">SSL encrypted & PCI compliant</small>
                      </div>
                    </div>
                    
                    <div className="d-flex align-items-center mb-3">
                      <i className="fas fa-truck me-2" style={{ color: '#FFD700', fontSize: '1.5rem' }}></i>
                      <div>
                        <div className="fw-bold" style={{ color: '#005B96' }}>Fast Delivery</div>
                        <small className="text-muted">2-5 business days</small>
                      </div>
                    </div>
                    
                    <div className="d-flex align-items-center">
                      <i className="fas fa-undo me-2" style={{ color: '#7B3F00', fontSize: '1.5rem' }}></i>
                      <div>
                        <div className="fw-bold" style={{ color: '#005B96' }}>Easy Returns</div>
                        <small className="text-muted">30-day return policy</small>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Checkout;
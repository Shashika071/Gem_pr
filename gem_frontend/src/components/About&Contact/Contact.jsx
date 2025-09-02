import React, { useState } from 'react';

import { FaPaperPlane } from 'react-icons/fa';
import { api } from '../../utils/api';
import { useEffect } from 'react';

const ContactUs = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: ''
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const response = await api.post('/contact', formData);
      
      if (response.data.success) {
        alert('Thank you for your message. We will get back to you soon!');
        setFormData({
          name: '',
          email: '',
          phone: '',
          message: ''
        });
      }
    } catch (error) {
      console.error('Error submitting form:', error);
      alert('There was an error sending your message. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{ backgroundColor: '#FAF9F6', minHeight: '100vh', padding: '2rem 0' }}>
      <div className="container">
         <div className="col-12 text-center mb-5">
            <h2 style={{ 
              color: '#7B3F00', 
              position: 'relative', 
              display: 'inline-block',
              paddingBottom: '1rem'
            }}>
              Contact Us
              <span style={{
                position: 'absolute',
                bottom: '0',
                left: '50%',
                transform: 'translateX(-50%)',
                width: '100px',
                height: '4px',
                backgroundColor: '#FFD700'
              }}></span>
            </h2>
            <p className="mt-3" style={{ color: '#1C3C29', maxWidth: '700px', margin: '0 auto' }}>
              Get in touch with us. We'd love to hear from you and answer any questions you may have.
            </p>
          </div>
        <div className="row">
          {/* Contact Form - Left Side */}
          <div className="col-lg-6 mb-5">
            <div style={{
              backgroundColor: '#FAF9F6',
              borderRadius: '12px',
              padding: '2.5rem',
              boxShadow: '0 15px 35px rgba(0,0,0,0.1)',
              border: '1px solid rgba(123, 63, 0, 0.1)',
              height: '100%'
            }}>
              <h3 style={{ 
                color: '#7B3F00', 
                marginBottom: '2rem',
                paddingBottom: '0.5rem',
                borderBottom: '2px solid #FFD700',
                display: 'inline-block'
              }}>
                Send us a Message
              </h3>
              
              <form onSubmit={handleSubmit}>
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label htmlFor="name" style={{ color: '#7B3F00', fontWeight: '500', marginBottom: '0.5rem' }}>Your Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      style={{
                        padding: '12px 15px',
                        borderRadius: '8px',
                        border: '1px solid #005B96',
                        backgroundColor: '#FFFFFF',
                        color: '#1C3C29',
                        fontSize: '1rem'
                      }}
                    />
                  </div>
                  <div className="col-md-6 mb-3">
                    <label htmlFor="email" style={{ color: '#7B3F00', fontWeight: '500', marginBottom: '0.5rem' }}>Your Email *</label>
                    <input
                      type="email"
                      className="form-control"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      style={{
                        padding: '12px 15px',
                        borderRadius: '8px',
                        border: '1px solid #005B96',
                        backgroundColor: '#FFFFFF',
                        color: '#1C3C29',
                        fontSize: '1rem'
                      }}
                    />
                  </div>
                </div>
                
                <div className="mb-3">
                  <label htmlFor="phone" style={{ color: '#7B3F00', fontWeight: '500', marginBottom: '0.5rem' }}>Phone Number</label>
                  <input
                    type="tel"
                    className="form-control"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    style={{
                      padding: '12px 15px',
                      borderRadius: '8px',
                      border: '1px solid #005B96',
                      backgroundColor: '#FFFFFF',
                      color: '#1C3C29',
                      fontSize: '1rem'
                    }}
                  />
                </div>
                
                <div className="mb-4">
                  <label htmlFor="message" style={{ color: '#7B3F00', fontWeight: '500', marginBottom: '0.5rem' }}>Your Message *</label>
                  <textarea
                    className="form-control"
                    id="message"
                    name="message"
                    rows="5"
                    value={formData.message}
                    onChange={handleChange}
                    required
                    style={{
                      padding: '15px',
                      borderRadius: '8px',
                      border: '1px solid #005B96',
                      backgroundColor: '#FFFFFF',
                      color: '#1C3C29',
                      fontSize: '1rem'
                    }}
                  ></textarea>
                </div>
                
                <button
                  type="submit"
                  className="btn w-100"
                  disabled={isSubmitting}
                  style={{
                    backgroundColor: isSubmitting ? '#cccccc' : '#7B3F00',
                    color: '#FFD700',
                    padding: '14px',
                    borderRadius: '8px',
                    fontWeight: '600',
                    fontSize: '1.1rem',
                    border: 'none',
                    transition: 'all 0.3s ease',
                    boxShadow: '0 4px 8px rgba(123, 63, 0, 0.2)',
                    cursor: isSubmitting ? 'not-allowed' : 'pointer'
                  }}
                  onMouseOver={(e) => {
                    if (!isSubmitting) {
                      e.target.style.backgroundColor = '#FFD700';
                      e.target.style.color = '#7B3F00';
                    }
                  }}
                  onMouseOut={(e) => {
                    if (!isSubmitting) {
                      e.target.style.backgroundColor = '#7B3F00';
                      e.target.style.color = '#FFD700';
                    }
                  }}
                >
                  <FaPaperPlane className="me-2" /> 
                  {isSubmitting ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            </div>
          </div>

          {/* Live Map - Right Side */}
          <div className="col-lg-6">
            <div style={{
              backgroundColor: '#FAF9F6',
              borderRadius: '12px',
              padding: '2rem',
              boxShadow: '0 15px 35px rgba(0,0,0,0.1)',
              border: '1px solid rgba(123, 63, 0, 0.1)',
              height: '93%'
            }}>
              <h3 style={{ 
                color: '#7B3F00', 
                marginBottom: '1.5rem',
                paddingBottom: '0.5rem',
                borderBottom: '2px solid #FFD700',
                display: 'inline-block'
              }}>
                Our Location
              </h3>
              
              {/* Map Container */}
              <div style={{
                height: '300px',
                borderRadius: '8px',
                overflow: 'hidden',
                border: '2px solid #005B96',
                boxShadow: '0 5px 15px rgba(0,0,0,0.1)'
              }}>
                {/* Embedded Google Map */}
                <iframe 
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3960.798467112139!2d79.8527554!3d6.9270786!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ae259130100c7bb%3A0x316f7afc3cbe32f1!2sGalle%20Rd%2C%20Colombo%2003%2C%20Sri%20Lanka!5e0!3m2!1sen!2sus!4v1652345678901!5m2!1sen!2sus" 
                  width="100%" 
                  height="100%" 
                  style={{ border: 0 }} 
                  allowFullScreen="" 
                  loading="lazy" 
                  referrerPolicy="no-referrer-when-downgrade"
                  title="Ceylon Suppliers Location"
                ></iframe>
              </div>
              
              {/* Contact Info Below Map */}
              <div className="row mt-4">
                <div className="col-md-6 mb-3">
                  <h5 style={{ color: '#7B3F00', marginBottom: '1rem' }}>Contact Information</h5>
                  <p style={{ margin: '0.3rem 0', color: '#1C3C29' }}>
                    <strong>Email:</strong> info@ceylonsuppliers.com
                  </p>
                  <p style={{ margin: '0.3rem 0', color: '#1C3C29' }}>
                    <strong>Phone:</strong> +94 11 234 5678
                  </p>
                  <p style={{ margin: '0.3rem 0', color: '#1C3C29' }}>
                    <strong>Mobile:</strong> +94 77 123 4567
                  </p>
                </div>
                <div className="col-md-6 mb-3">
                  <h5 style={{ color: '#7B3F00', marginBottom: '1rem' }}>Business Hours</h5>
                  <p style={{ margin: '0.3rem 0', color: '#1C3C29' }}>
                    <strong>Monday-Friday:</strong> 9:00 AM - 6:00 PM
                  </p>
                  <p style={{ margin: '0.3rem 0', color: '#1C3C29' }}>
                    <strong>Saturday:</strong> 10:00 AM - 4:00 PM
                  </p>
                  <p style={{ margin: '0.3rem 0', color: '#1C3C29' }}>
                    <strong>Sunday:</strong> Closed
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactUs;
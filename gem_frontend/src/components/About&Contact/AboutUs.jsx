import { FaAward, FaGlobeAsia, FaHeart, FaLeaf, FaUsers } from 'react-icons/fa';

import React from 'react';
import { assets } from '../../assets/assets';
import { useEffect } from 'react';

const AboutUs = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div style={{ backgroundColor: '#FAF9F6', minHeight: '100vh', padding: '2rem 0' }}>
      <div className="container">
       

        {/* Mission Section */}
        <div className="row mb-5">
          <div className="col-12 text-center mb-5">
            <h2 style={{ 
              color: '#7B3F00', 
              position: 'relative', 
              display: 'inline-block',
              paddingBottom: '1rem'
            }}>
              Our Mission & Values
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
              We are committed to excellence in every aspect of our business, from sourcing to delivery.
            </p>
          </div>
          <div className="col-md-4 mb-4">
            <div style={{
              backgroundColor: '#FAF9F6',
              padding: '2.5rem 2rem',
              borderRadius: '8px',
              height: '100%',
              boxShadow: '0 10px 25px rgba(0,0,0,0.05)',
              borderTop: '5px solid #005B96',
              transition: 'transform 0.3s ease'
            }} className="hover-lift">
              <div style={{
                width: '70px',
                height: '70px',
                backgroundColor: '#FFD700',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1.5rem'
              }}>
                <FaUsers style={{ color: '#005B96', fontSize: '1.8rem' }} />
              </div>
              <h4 style={{ color: '#7B3F00', marginBottom: '1rem' }}>Community Focus</h4>
              <p style={{ color: '#1C3C29' }}>
                We support local Sri Lankan producers and farmers, helping them reach global markets while preserving traditional production methods.
              </p>
            </div>
          </div>
          <div className="col-md-4 mb-4">
            <div style={{
              backgroundColor: '#FAF9F6',
              padding: '2.5rem 2rem',
              borderRadius: '8px',
              height: '100%',
              boxShadow: '0 10px 25px rgba(0,0,0,0.05)',
              borderTop: '5px solid #3A6B35',
              transition: 'transform 0.3s ease'
            }} className="hover-lift">
              <div style={{
                width: '70px',
                height: '70px',
                backgroundColor: '#FFD700',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1.5rem'
              }}>
                <FaGlobeAsia style={{ color: '#3A6B35', fontSize: '1.8rem' }} />
              </div>
              <h4 style={{ color: '#7B3F00', marginBottom: '1rem' }}>Global Reach</h4>
              <p style={{ color: '#1C3C29' }}>
                Bringing authentic Sri Lankan products to customers worldwide while maintaining the highest quality standards and cultural authenticity.
              </p>
            </div>
          </div>
          <div className="col-md-4 mb-4">
            <div style={{
              backgroundColor: '#FAF9F6',
              padding: '2.5rem 2rem',
              borderRadius: '8px',
              height: '100%',
              boxShadow: '0 10px 25px rgba(0,0,0,0.05)',
              borderTop: '5px solid #7B3F00',
              transition: 'transform 0.3s ease'
            }} className="hover-lift">
              <div style={{
                width: '70px',
                height: '70px',
                backgroundColor: '#FFD700',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1.5rem'
              }}>
                <FaLeaf style={{ color: '#7B3F00', fontSize: '1.8rem' }} />
              </div>
              <h4 style={{ color: '#7B3F00', marginBottom: '1rem' }}>Sustainability</h4>
              <p style={{ color: '#1C3C29' }}>
                Committed to environmentally responsible practices throughout our supply chain, from sourcing to delivery.
              </p>
            </div>
          </div>
        </div>

        {/* Story Section */}
        <div style={{
          backgroundColor: '#005B96',
          borderRadius: '12px',
          padding: '4rem 3rem',
          color: '#FAF9F6',
          marginBottom: '4rem',
          backgroundImage: 'linear-gradient(to right, #005B96, #1C3C29)',
          position: 'relative',
          overflow: 'hidden'
        }}>
          <div className="row align-items-center position-relative">
            <div className="col-md-8">
              <h2 style={{ color: '#FFD700', marginBottom: '1.5rem', position: 'relative' }}>Our Story</h2>
              <p style={{ fontSize: '1.1rem', lineHeight: '1.7', position: 'relative' }}>
                Founded in 2010, Ceylon Suppliers began as a small family business with a passion for sharing the authentic flavors of Sri Lanka with the world. What started as a modest operation exporting premium Ceylon tea has now grown into a comprehensive supplier of diverse Sri Lankan products.
              </p>
              <p style={{ fontSize: '1.1rem', lineHeight: '1.7', position: 'relative' }}>
                Today, we partner with over 200 local producers and farmers across Sri Lanka, bringing you the finest selection of teas, spices, handicrafts, and other specialty products while maintaining our commitment to quality, authenticity, and fair trade practices.
              </p>
            </div>
            <div className="col-md-4 text-center position-relative">
              <div style={{
                width: '260px',
                height: '260px',
                backgroundColor: '#ffffffff',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto',
                border: '2px solid #7B3F00',
                boxShadow: '0 0 0 2px #FFD700'
              }}>
                <img src={assets.Logo} alt="" />
              </div>
            </div>
          </div>
        </div>

        {/* Stats Section */}
        <div className="row text-center mb-5">
          <div className="col-md-3 col-6 mb-4">
            <h2 style={{ color: '#7B3F00', fontWeight: 'bold' }}>200+</h2>
            <p style={{ color: '#1C3C29' }}>Local Partners</p>
          </div>
          <div className="col-md-3 col-6 mb-4">
            <h2 style={{ color: '#7B3F00', fontWeight: 'bold' }}>500+</h2>
            <p style={{ color: '#1C3C29' }}>Products</p>
          </div>
          <div className="col-md-3 col-6 mb-4">
            <h2 style={{ color: '#7B3F00', fontWeight: 'bold' }}>14+</h2>
            <p style={{ color: '#1C3C29' }}>Years</p>
          </div>
          <div className="col-md-3 col-6 mb-4">
            <h2 style={{ color: '#7B3F00', fontWeight: 'bold' }}>10K+</h2>
            <p style={{ color: '#1C3C29' }}>Happy Customers</p>
          </div>
        </div>
      </div>

      <style>
        {`
          .hover-lift:hover {
            transform: translateY(-5px);
          }
        `}
      </style>
    </div>
  );
};

export default AboutUs;
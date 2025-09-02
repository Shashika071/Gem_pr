import React, { useEffect, useState } from 'react';
import { api, baseURL } from '../../utils/api';

import { useNavigate } from 'react-router-dom';

const FeaturedProducts = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchFeaturedProducts = async () => {
      try {
        const response = await api.get('/user/featured');
        if (response.data.success) setFeaturedProducts(response.data.data);
        else setError('Failed to fetch featured products');
      } catch (err) {
        setError('Error fetching featured products');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchFeaturedProducts();
  }, []);

  if (loading) return (
    <section className="py-5 text-center" style={{ backgroundColor: '#F0F3F1' }}>
      <div className="spinner-border text-success" role="status">
        <span className="visually-hidden">Loading...</span>
      </div>
      <p className="mt-3 text-success fw-semibold">Loading featured products...</p>
    </section>
  );

  if (error) return (
    <section className="py-5 text-center" style={{ backgroundColor: '#F0F3F1' }}>
      <div className="alert alert-danger d-inline-block shadow-sm">{error}</div>
    </section>
  );

  return (
    <section className="py-5" style={{ backgroundColor: '#F0F3F1' }}>
      {/* Header */}
      <div className="text-center mb-5">
        <h2 className="fw-bold gradient-text" style={{ fontSize: '2.5rem' }}>
          Featured Products
        </h2>
        <p style={{ color: '#3A6B35', fontSize: '1.1rem' }}>
          Carefully curated for excellence – explore the best we offer.
        </p>
        <div className="mx-auto my-3" style={{
          width: '80px',
          height: '4px',
          background: 'linear-gradient(90deg, #3A6B35, #FFD700)',
          borderRadius: '2px'
        }}></div>
      </div>

      {/* Products Grid */}
      <div className="container">
        <div className="row g-4">
          {featuredProducts.map(product => (
            <div key={product._id} className="col-xl-3 col-lg-4 col-md-6 col-sm-12">
              <div
                className="p-3 rounded-4 shadow-sm position-relative overflow-hidden card-hover"
                style={{
                  background: 'rgba(255, 255, 255, 0.2)',
                  backdropFilter: 'blur(10px)',
                  cursor: 'pointer',
                  height: '300px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  transition: 'transform 0.4s, box-shadow 0.4s'
                }}
              >
                {/* Product Image */}
               <div
  className="product-image"
  style={{
    flex: 1,
    borderRadius: '16px',
    background: product.image
      ? `url(${encodeURI(`${baseURL}${product.image.replace(/\\/g, '/')}`)}) center/cover no-repeat`
      : '#E0E0E0',
    marginBottom: '1rem',
    transition: 'transform 0.5s',
  }}
></div>

                {/* Product Info */}
                <div>
                  <h5 className="fw-bold text-dark">{product.name}</h5>
                  <p className="fw-semibold text-success mb-3" style={{ fontSize: '1.1rem' }}>
                    £{product.sellingPrice.toLocaleString()}
                  </p>
                  <button
                    className="btn w-100 fw-bold shop-btn"
                    style={{
                      background: 'linear-gradient(135deg, #3A6B35, #005B96)',
                      color: '#FAF9F6',
                      borderRadius: '50px',
                      padding: '10px 15px',
                      transition: 'all 0.3s ease',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                    }}
                    onClick={() => navigate(`/product/${product._id}`)}
                  >
                    🛒 Shop Now
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Extra CSS for hover effects and text animation */}
      <style>{`
        .card-hover:hover {
          transform: translateY(-10px) scale(1);
          box-shadow: 0 20px 40px rgba(58, 107, 53, 0.25);
        }
        .card-hover:hover .product-image {
          transform: scale(1);
        }
        .shop-btn:hover {
          transform: scale(1.05);
          box-shadow: 0 6px 18px rgba(0,0,0,0.15);
        }
        /* Gradient animated header text */
        .gradient-text {
          background: linear-gradient(90deg, #3A6B35, #FFD700, #3A6B35);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-size: 200% auto;
          animation: gradientMove 4s linear infinite;
        }
        @keyframes gradientMove {
          0% { background-position: 0% center; }
          100% { background-position: 200% center; }
        }
      `}</style>
    </section>
  );
};

export default FeaturedProducts;

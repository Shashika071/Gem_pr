import 'react-toastify/dist/ReactToastify.css';

import React, { useEffect, useState } from 'react';
import { ToastContainer, toast } from 'react-toastify';
import { api, baseURL } from '../../utils/api';
import { useLocation, useNavigate } from 'react-router-dom';

import { useCart } from '../../App';

const AllProducts = () => {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [visibleProducts, setVisibleProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAll, setShowAll] = useState(false);
  const [addingProductId, setAddingProductId] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { addToCart } = useCart();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const searchParams = new URLSearchParams(location.search);
        const searchQuery = searchParams.get('search');
        
        let url = '/user/products';
        if (searchQuery) {
          url = `/user/products?search=${encodeURIComponent(searchQuery)}`;
        }
        
        const response = await api.get(url);
        if (response.data.success) {
          setProducts(response.data.data);
          setFilteredProducts(response.data.data);
          setVisibleProducts(response.data.data.slice(0, 12));
        } else {
          setError('Failed to fetch products');
        }
      } catch (err) {
        setError('Error fetching products');
        console.error('API Error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [location.search]);

  const handleSeeMore = () => {
    setVisibleProducts(filteredProducts);
    setShowAll(true);
  };

  const handleQuickAddToCart = async (product, e) => {
    e.stopPropagation();
    setAddingProductId(product._id);
    setTimeout(() => {
      addToCart(product);
      setAddingProductId(null);
      toast.success(`✨ ${product.name} added to cart!`, {
        position: "top-center",
        autoClose: 2000,
        theme: "light",
      });
    }, 300);
  };

  const searchParams = new URLSearchParams(location.search);
  const searchQuery = searchParams.get('search');

  if (loading) {
    return (
      <section className="py-5 w-100 d-flex justify-content-center align-items-center" style={{ backgroundColor: '#FAF9F6', minHeight: '60vh' }}>
        <div className="spinner-border text-success" style={{ width: '3rem', height: '3rem' }} role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="py-5 w-100 text-center" style={{ backgroundColor: '#FAF9F6', minHeight: '60vh' }}>
        <div className="alert alert-danger shadow-sm">{error}</div>
      </section>
    );
  }

  return (
    <section className="py-4 w-100" style={{ backgroundColor: '#FDFDFB', minHeight: '100vh' }}>
      {/* Header */}
      <div className="container text-center mb-4">
        <h2 className="fw-bold mb-2" style={{ color: '#2E4A32', fontSize: '2.1rem' }}>
          {searchQuery ? `Search Results for "${searchQuery}"` : 'Discover Our Collection'}
        </h2>
        <p className="mb-2" style={{ color: '#6D8F72', fontSize: '1rem' }}>
          {searchQuery 
            ? `Found ${filteredProducts.length} product${filteredProducts.length !== 1 ? 's' : ''}`
            : 'Browse light, elegant, and curated selections'}
        </p>
        <div className="mx-auto" style={{ width: '80px', height: '4px', background: 'linear-gradient(90deg,#A8E6CF,#FFD700)', borderRadius: '3px' }}></div>
      </div>

      {/* Products Grid */}
      <div className="container">
        {filteredProducts.length === 0 ? (
          <div className="text-center py-5">
            <h4 style={{ color: '#6D8F72' }}>No products found</h4>
            {searchQuery && (
              <p style={{ color: '#6D8F72' }}>Try another search term or browse all products.</p>
            )}
          </div>
        ) : (
          <>
            <div className="row g-4">
              {visibleProducts.map((product) => (
                <div key={product._id} className="col-xl-3 col-lg-4 col-md-6 col-sm-12">
                  <div
                    className="product-card shadow-sm border h-100"
                    style={{
                      borderRadius: '14px',
                      overflow: 'hidden',
                      cursor: 'pointer',
                      background: '#fff',
                      borderColor: '#EAEAEA',
                      transition: 'all 0.3s ease',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-6px)';
                      e.currentTarget.style.boxShadow = '0 10px 20px rgba(0,0,0,0.08)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.05)';
                    }}
                    onClick={() => navigate(`/product/${product._id}`)}
                  >
                    {/* Image */}
                    <div
                      style={{
                        height: '200px',
                        background: product.image 
                          ? `url(${encodeURI(`${baseURL}${product.image.replace(/\\/g, '/')}`)}) center/cover no-repeat`
                          : 'linear-gradient(135deg,#F5F5F5,#EAEAEA)',
                      }}
                    ></div>

                    {/* Body */}
                    <div className="p-3 d-flex flex-column justify-content-between" style={{ minHeight: '160px' }}>
                      <h5 
                        className="fw-bold mb-2 text-truncate"
                        style={{ color: '#2E4A32', fontSize: '1.05rem' }}
                      >
                        {product.name}
                      </h5>
                      <div className="d-flex justify-content-between align-items-center mb-3">
                        <span 
                          className="fw-bold px-3 py-1 rounded-pill"
                          style={{ 
                            backgroundColor: '#FDFDFB', 
                            border: '1px solid #D8E3DA',
                            color: '#2E4A32', 
                            fontSize: '0.95rem' 
                          }}
                        >
                          £{product.sellingPrice}
                        </span>
                        {/* Quick Add */}
                        <div 
                          onClick={(e) => handleQuickAddToCart(product, e)}
                          style={{
                            width: '36px',
                            height: '36px',
                            borderRadius: '50%',
                            backgroundColor: '#A8E6CF',
                            color: '#2E4A32',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            transition: 'all 0.2s ease',
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = '#FFD700';
                            e.currentTarget.style.color = '#2E4A32';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = '#A8E6CF';
                            e.currentTarget.style.color = '#2E4A32';
                          }}
                        >
                          {addingProductId === product._id ? (
                            <div className="spinner-border spinner-border-sm text-dark" role="status">
                              <span className="visually-hidden">Adding...</span>
                            </div>
                          ) : (
                            <span style={{ fontSize: '20px', fontWeight: 'bold' }}>+</span>
                          )}
                        </div>
                      </div>
                      <button
                        className="btn w-100 fw-semibold"
                        style={{
                          background: 'linear-gradient(135deg,#FDFDFB,#EAF7EE)',
                          color: '#2E4A32',
                          borderRadius: '28px',
                          border: '1px solid #D8E3DA',
                          padding: '8px 0',
                          fontSize: '0.95rem',
                          transition: 'all 0.3s ease',
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/product/${product._id}`);
                        }}
                        onMouseEnter={(e) => {
                          e.target.style.background = 'linear-gradient(135deg,#FFD700,#FFF6CC)';
                          e.target.style.color = '#2E4A32';
                        }}
                        onMouseLeave={(e) => {
                          e.target.style.background = 'linear-gradient(135deg,#FDFDFB,#EAF7EE)';
                          e.target.style.color = '#2E4A32';
                        }}
                      >
                        View Details
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {!showAll && filteredProducts.length > 12 && (
              <div className="text-center mt-4">
                <button 
                  className="btn btn-lg px-4 fw-bold"
                  onClick={handleSeeMore}
                  style={{ 
                    background: 'linear-gradient(135deg,#FFF6CC,#A8E6CF)',
                    color: '#2E4A32',
                    borderRadius: '28px',
                    border: '1px solid #EAEAEA',
                    boxShadow: '0 6px 16px rgba(0,0,0,0.08)'
                  }}
                >
                  Load More
                </button>
              </div>
            )}
          </>
        )}
      </div>

      <ToastContainer />
    </section>
  );
};

export default AllProducts;

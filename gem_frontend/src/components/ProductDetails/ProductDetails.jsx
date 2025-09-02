import 'react-toastify/dist/ReactToastify.css';

import React, { useEffect, useState } from 'react';
import { ToastContainer, toast } from 'react-toastify';
import { api, baseURL } from '../../utils/api';
import { useNavigate, useParams } from 'react-router-dom';

import { useCart } from '../../App';

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const { addToCart } = useCart();

  useEffect(() => {
    window.scrollTo(0, 0);
    const fetchProduct = async () => {
      try {
        const response = await api.get(`/user/products/${id}`);
        if (response.data.success) {
          setProduct(response.data.data);
        } else {
          setError('Failed to fetch product details');
        }
      } catch (err) {
        setError('Error fetching product details');
        console.error('API Error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const handleAddToCart = () => {
    if (product) {
      addToCart({ ...product, cartQuantity: quantity });
      toast.success(`${product.name} added to cart successfully!`, {
        position: 'top-right',
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        theme: 'light',
        style: {
          background: 'linear-gradient(135deg, #4CAF50, #45a049)',
          color: 'white',
          borderRadius: '12px',
          boxShadow: '0 8px 32px rgba(76, 175, 80, 0.3)'
        }
      });
    }
  };

  const handleQuantityChange = (e) => {
    const value = parseInt(e.target.value);
    if (value > 0 && value <= product.quantity) {
      setQuantity(value);
    }
  };

  const increaseQuantity = () => {
    if (quantity < product.quantity) {
      setQuantity(quantity + 1);
    }
  };

  const decreaseQuantity = () => {
    if (quantity > 1) {
      setQuantity(quantity - 1);
    }
  };

  if (loading) {
    return (
      <>
        <style jsx>{`
          .product-container {
            background: linear-gradient(135deg, #FAF9F6 0%, #F5F5DC 100%);
            min-height: 100vh;
            padding: 2rem 0;
          }

          .loading-container {
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            min-height: 60vh;
            background: white;
            border-radius: 20px;
            box-shadow: 0 8px 30px rgba(0, 91, 150, 0.1);
            margin: 2rem;
            padding: 3rem;
          }

          .loading-spinner {
            width: 50px;
            height: 50px;
            border: 3px solid #F5F5DC;
            border-top: 3px solid #005B96;
            border-radius: 50%;
            animation: spin 1s linear infinite;
            margin-bottom: 1rem;
          }

          .loading-text {
            color: #005B96;
            font-size: 1.1rem;
            font-weight: 500;
            margin-bottom: 0.5rem;
          }

          .loading-subtitle {
            color: #7B3F00;
            font-size: 0.9rem;
          }

          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
        <div className="product-container">
          <div className="container">
            <div className="loading-container">
              <div className="loading-spinner"></div>
              <h5 className="loading-text">Loading product details...</h5>
              <p className="loading-subtitle">Please wait while we fetch the information</p>
            </div>
          </div>
        </div>
      </>
    );
  }

  if (error || !product) {
    return (
      <>
        <style jsx>{`
          .product-container {
            background: linear-gradient(135deg, #FAF9F6 0%, #F5F5DC 100%);
            min-height: 100vh;
            padding: 2rem 0;
          }

          .error-container {
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            min-height: 60vh;
            background: white;
            border-radius: 20px;
            box-shadow: 0 8px 30px rgba(0, 91, 150, 0.1);
            margin: 2rem;
            padding: 3rem;
            text-align: center;
          }

          .error-icon {
            font-size: 3rem;
            color: #dc3545;
            margin-bottom: 1.5rem;
          }

          .error-title {
            color: #005B96;
            font-size: 1.5rem;
            font-weight: 600;
            margin-bottom: 1rem;
          }

          .error-message {
            color: #7B3F00;
            font-size: 1rem;
            margin-bottom: 2rem;
          }

          .back-button {
            background: linear-gradient(135deg, #005B96 0%, #3A6B35 100%);
            border: none;
            border-radius: 12px;
            padding: 0.75rem 1.5rem;
            font-size: 1rem;
            font-weight: 600;
            color: white;
            transition: all 0.3s ease;
            box-shadow: 0 4px 15px rgba(0, 91, 150, 0.3);
          }

          .back-button:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 20px rgba(0, 91, 150, 0.4);
            color: white;
          }
        `}</style>
        <div className="product-container">
          <div className="container">
            <div className="error-container">
              <i className="fas fa-exclamation-triangle error-icon"></i>
              <h4 className="error-title">Product Not Found</h4>
              <p className="error-message">{error || 'The product you are looking for does not exist or has been removed.'}</p>
              <button 
                className="btn back-button"
                onClick={() => navigate(-1)}
              >
                <i className="fas fa-arrow-left me-2"></i>Go Back
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }

  const imageUrl = product.image 
    ? `${baseURL}${product.image.replace(/\\/g, '/')}`
    : null;

  const isExpiringSoon = () => {
    const expireDate = new Date(product.expireDate);
    const today = new Date();
    const daysUntilExpiry = Math.ceil((expireDate - today) / (1000 * 60 * 60 * 24));
    return daysUntilExpiry <= 7;
  };

  const getStockStatus = () => {
    if (product.quantity === 0) return { text: 'Out of Stock', class: 'text-danger', badge: 'bg-danger' };
    if (product.quantity <= 5) return { text: 'Low Stock', class: 'text-warning', badge: 'bg-warning' };
    return { text: 'In Stock', class: 'text-success', badge: 'bg-success' };
  };

  const stockStatus = getStockStatus();

  return (
    <>
      <style jsx>{`
        .product-container {
          background: linear-gradient(135deg, #FAF9F6 0%, #F5F5DC 100%);
          min-height: 100vh;
          padding: 2rem 0;
        }

        .breadcrumb-section {
          background: white;
          border-bottom: 1px solid #F5F5DC;
          padding: 1rem 0;
        }

        .breadcrumb-button {
          background: none;
          border: none;
          color: #7B3F00;
          text-decoration: none;
          padding: 0;
          font-size: 0.9rem;
        }

        .breadcrumb-button:hover {
          color: #005B96;
          text-decoration: underline;
        }

        .breadcrumb-item.active {
          color: #005B96;
          font-weight: 500;
        }

        .back-button {
          background: white;
          color: #005B96;
          border: 2px solid #005B96;
          border-radius: 12px;
          padding: 0.5rem 1rem;
          transition: all 0.3s ease;
          font-size: 0.9rem;
          font-weight: 500;
          box-shadow: 0 2px 8px rgba(0, 91, 150, 0.1);
        }

        .back-button:hover {
          background: #005B96;
          color: white;
          transform: translateY(-1px);
          box-shadow: 0 4px 15px rgba(0, 91, 150, 0.2);
        }

        .product-card {
          background: white;
          border-radius: 20px;
          box-shadow: 0 8px 30px rgba(0, 91, 150, 0.1);
          border: none;
          overflow: hidden;
        }

        .image-container {
          height: 400px;
          background: linear-gradient(135deg, #F5F5DC 0%, #E6E6DC 100%);
          border-radius: 15px;
          position: relative;
          overflow: hidden;
        }

        .product-image {
          width: 100%;
          height: 100%;
          object-fit: contain;
          background-size: contain;
          background-position: center;
          background-repeat: no-repeat;
        }

        .no-image-placeholder {
          display: flex;
          align-items: center;
          justify-content: center;
          height: 100%;
        }

        .no-image-icon {
          font-size: 3rem;
          color: #7B3F00;
          opacity: 0.5;
        }

        .expire-badge {
          position: absolute;
          top: 15px;
          right: 15px;
          background: linear-gradient(135deg, #FFD700 0%, #FF8C00 100%);
          color: #7B3F00;
          padding: 0.4rem 0.8rem;
          border-radius: 20px;
          font-size: 0.8rem;
          font-weight: 600;
          box-shadow: 0 3px 10px rgba(255, 215, 0, 0.3);
        }

        .product-title {
          color: #005B96;
          font-weight: 700;
          font-size: 1.8rem;
          margin-bottom: 1rem;
          line-height: 1.3;
        }

        .product-badges {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin-bottom: 1.5rem;
          flex-wrap: wrap;
        }

        .stock-badge {
          padding: 0.4rem 0.8rem;
          border-radius: 15px;
          font-size: 0.8rem;
          font-weight: 600;
          display: inline-flex;
          align-items: center;
          gap: 0.3rem;
        }

        .category-badge {
          background: #F5F5DC;
          color: #7B3F00;
          border: 1px solid #E6E6DC;
          padding: 0.4rem 0.8rem;
          border-radius: 15px;
          font-size: 0.8rem;
          font-weight: 500;
        }

        .price-section {
          margin-bottom: 1.5rem;
        }

        .price {
          font-size: 2rem;
          font-weight: 700;
          color: #3A6B35;
          margin-bottom: 0.25rem;
        }

        .price-unit {
          color: #7B3F00;
          font-size: 0.9rem;
        }

        .details-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1rem;
          margin-bottom: 1.5rem;
        }

        .detail-card {
          background: #FAF9F6;
          border-radius: 12px;
          padding: 1rem;
          border: 1px solid #F5F5DC;
        }

        .detail-label {
          color: #7B3F00;
          font-size: 0.8rem;
          margin-bottom: 0.25rem;
        }

        .detail-value {
          color: #005B96;
          font-weight: 600;
          font-size: 0.9rem;
        }

        .quantity-section {
          margin-bottom: 1.5rem;
        }

        .quantity-label {
          color: #005B96;
          font-weight: 600;
          font-size: 1rem;
          margin-bottom: 0.75rem;
        }

        .quantity-controls {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin-bottom: 1rem;
        }

        .quantity-input-group {
          display: flex;
          border: 2px solid #F5F5DC;
          border-radius: 8px;
          overflow: hidden;
          width: 120px;
        }

        .quantity-btn {
          background: #F5F5DC;
          border: none;
          padding: 0.5rem;
          color: #005B96;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.9rem;
        }

        .quantity-btn:hover:not(:disabled) {
          background: #005B96;
          color: white;
        }

        .quantity-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .quantity-input {
          border: none;
          text-align: center;
          font-weight: 600;
          color: #005B96;
          background: white;
          width: 50px;
          padding: 0.5rem 0.25rem;
          font-size: 0.9rem;
        }

        .quantity-input:focus {
          outline: none;
          box-shadow: none;
        }

        .quantity-info {
          color: #7B3F00;
          font-size: 0.8rem;
        }

        .add-to-cart-btn {
          background: linear-gradient(135deg, #3A6B35 0%, #2E5A2E 100%);
          border: none;
          border-radius: 12px;
          padding: 0.8rem 1.5rem;
          font-size: 1rem;
          font-weight: 600;
          color: white;
          width: 100%;
          transition: all 0.3s ease;
          box-shadow: 0 4px 15px rgba(58, 107, 53, 0.3);
        }

        .add-to-cart-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(58, 107, 53, 0.4);
          color: white;
        }

        .out-of-stock-alert {
          background: linear-gradient(135deg, #FFF3CD 0%, #FCE4B6 100%);
          border: 1px solid #FFE69C;
          border-radius: 12px;
          padding: 1rem;
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .alert-icon {
          color: #856404;
          font-size: 1.2rem;
        }

        .alert-content strong {
          color: #856404;
          font-weight: 600;
        }

        .alert-content .small {
          color: #856404;
          font-size: 0.9rem;
          margin-top: 0.25rem;
        }

        .description-section {
          border-top: 2px solid #F5F5DC;
          padding-top: 1.5rem;
          margin-top: 1.5rem;
        }

        .description-title {
          color: #005B96;
          font-weight: 600;
          font-size: 1.1rem;
          margin-bottom: 1rem;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .description-text {
          color: #7B3F00;
          line-height: 1.6;
          font-size: 0.9rem;
          margin-bottom: 1rem;
        }

        .additional-info {
          border-top: 1px solid #F5F5DC;
          padding-top: 1rem;
          margin-top: 1rem;
        }

        .additional-info-text {
          color: #7B3F00;
          font-size: 0.8rem;
        }

        .additional-info strong {
          color: #005B96;
        }

        @media (max-width: 768px) {
          .product-title {
            font-size: 1.5rem;
          }
          
          .price {
            font-size: 1.6rem;
          }
          
          .details-grid {
            grid-template-columns: 1fr;
          }
          
          .quantity-controls {
            flex-direction: column;
            align-items: flex-start;
            gap: 0.5rem;
          }
        }
      `}</style>

      {/* Breadcrumb */}
      <nav aria-label="breadcrumb" className="breadcrumb-section">
        <div className="container">
          <ol className="breadcrumb mb-0">
            <li className="breadcrumb-item">
              <button 
                className="breadcrumb-button"
                onClick={() => navigate('/')}
              >
                Home
              </button>
            </li>
            <li className="breadcrumb-item">
              <button 
                className="breadcrumb-button"
                onClick={() => navigate('/products')}
              >
                Products
              </button>
            </li>
            <li className="breadcrumb-item active" aria-current="page">{product.name}</li>
          </ol>
        </div>
      </nav>

      <section className="product-container">
        <div className="container">
          {/* Back Button */}
          <button 
            className="btn back-button mb-4 d-flex align-items-center"
            onClick={() => navigate(-1)}
          >
            <i className="fas fa-arrow-left me-2"></i>
            Back to Products
          </button>

          <div className="row g-4">
            {/* Image Section */}
            <div className="col-lg-5">
              <div className="product-card">
                <div className="image-container">
                  {imageUrl ? (
                    <div
                      className="product-image"
                      style={{
                        backgroundImage: `url(${imageUrl})`,
                      }}
                    />
                  ) : (
                    <div className="no-image-placeholder">
                      <i className="fas fa-image no-image-icon"></i>
                    </div>
                  )}
                  {isExpiringSoon() && (
                    <div className="expire-badge">
                      <i className="fas fa-clock me-1"></i>
                      Expires Soon
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Product Information */}
            <div className="col-lg-7">
              <div className="product-card">
                <div className="card-body p-4">
                  {/* Product Title */}
                  <h1 className="product-title">{product.name}</h1>
                  
                  <div className="product-badges">
                    <span className={`stock-badge ${stockStatus.badge} text-white`}>
                      <i className="fas fa-circle"></i>
                      {stockStatus.text}
                    </span>
                    {product.category?.name && (
                      <span className="category-badge">
                        {product.category.name}
                      </span>
                    )}
                  </div>

                  {/* Price */}
                  <div className="price-section">
                    <div className="price">£{product.sellingPrice}</div>
                    <div className="price-unit">per unit</div>
                  </div>

                  {/* Product Details */}
                  <div className="details-grid">
                    <div className="detail-card">
                      <div className="detail-label">Available Stock</div>
                      <div className="detail-value">{product.quantity} units</div>
                    </div>
                    <div className="detail-card">
                      <div className="detail-label">Expires On</div>
                      <div className="detail-value">
                        {new Date(product.expireDate).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric'
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Quantity and Add to Cart */}
                  {product.quantity > 0 ? (
                    <div className="quantity-section">
                      <label className="quantity-label">
                        Quantity:
                      </label>
                      <div className="quantity-controls">
                        <div className="quantity-input-group">
                          <button 
                            className="quantity-btn"
                            type="button"
                            onClick={decreaseQuantity}
                            disabled={quantity <= 1}
                          >
                            <i className="fas fa-minus"></i>
                          </button>
                          <input
                            type="number"
                            className="quantity-input"
                            value={quantity}
                            onChange={handleQuantityChange}
                            min="1"
                            max={product.quantity}
                          />
                          <button 
                            className="quantity-btn"
                            type="button"
                            onClick={increaseQuantity}
                            disabled={quantity >= product.quantity}
                          >
                            <i className="fas fa-plus"></i>
                          </button>
                        </div>
                        <span className="quantity-info">of {product.quantity} available</span>
                      </div>

                      <button
                        className="btn add-to-cart-btn"
                        onClick={handleAddToCart}
                      >
                        <i className="fas fa-shopping-cart me-2"></i>
                        Add to Cart • £   {(product.sellingPrice * quantity).toFixed(2)}
                      </button>
                    </div>
                  ) : (
                    <div className="out-of-stock-alert">
                      <i className="fas fa-exclamation-triangle alert-icon"></i>
                      <div className="alert-content">
                        <strong>Out of Stock</strong>
                        <div className="small">This product is currently unavailable.</div>
                      </div>
                    </div>
                  )}

                  {/* Description */}
                  <div className="description-section">
                    <h6 className="description-title">
                      <i className="fas fa-info-circle"></i>
                      Product Description
                    </h6>
                    <p className="description-text">
                      {product.description || 'This is a high-quality product available in our store. Contact us for more detailed information.'}
                    </p>
                  </div>

                  {/* Additional Info */}
                  <div className="additional-info">
                    <div className="additional-info-text">
                      <strong>Added:</strong> {new Date(product.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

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
        theme="light"
        toastStyle={{
          borderRadius: '12px',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)'
        }}
      />
    </>
  );
};

export default ProductDetails;
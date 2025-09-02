import './ProductCards.css';

import React from 'react';

const ProductCards = ({ addToCart }) => {
  return (
    <section className="product-cards py-5 bg-light">
      <div className="container">
        <div className="row">
          <div className="col-md-6 mb-4">
            <div className="card border-0 h-100 product-card-1">
              <div className="card-body d-flex align-items-center">
                <div className="flex-grow-1">
                  <h3 className="card-title">Fresh Summer With Pineapple Juice</h3>
                  <p className="card-text mb-3">
                    <span className="text-warning">Just $129.99</span>
                  </p>
                  <button 
                    className="btn btn-light btn-lg"
                    onClick={addToCart}
                  >
                    Shop Now
                  </button>
                </div>
                <div className="text-end">
                  <div style={{fontSize: '4rem'}}>🍍</div>
                </div>
              </div>
            </div>
          </div>
          
          <div className="col-md-6 mb-4">
            <div className="card border-0 h-100 product-card-2">
              <div className="card-body d-flex align-items-center">
                <div className="flex-grow-1">
                  <h3 className="card-title">Raw Fish Seabass With Spices</h3>
                  <p className="card-text mb-3">
                    <span className="badge bg-warning text-dark">25% Off</span>
                  </p>
                  <button 
                    className="btn btn-light btn-lg"
                    onClick={addToCart}
                  >
                    Shop Now
                  </button>
                </div>
                <div className="text-end">
                  <div style={{fontSize: '4rem'}}>🐟</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProductCards;
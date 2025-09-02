import React from 'react';

const FeaturesSection = () => {
  return (
    <section className="py-4 soft-beige">
      <div className="container">
        <div className="row">
          <div className="col-md-3 text-center">
            <div className="d-flex align-items-center justify-content-center">
              <i className="fas fa-shipping-fast text-ceylon-green fs-3 me-3"></i>
              <div className="text-start">
                <h6 className="mb-0 text-tea-leaf-dark">Free Delivery</h6>
                <small className="text-cinnamon-brown">For all orders over £99</small>
              </div>
            </div>
          </div>
          <div className="col-md-3 text-center">
            <div className="d-flex align-items-center justify-content-center">
              <i className="fas fa-undo text-ceylon-green fs-3 me-3"></i>
              <div className="text-start">
                <h6 className="mb-0 text-tea-leaf-dark">90 Days Return</h6>
                <small className="text-cinnamon-brown">If goods have problems</small>
              </div>
            </div>
          </div>
          <div className="col-md-3 text-center">
            <div className="d-flex align-items-center justify-content-center">
              <i className="fas fa-shield-alt text-ceylon-green fs-3 me-3"></i>
              <div className="text-start">
                <h6 className="mb-0 text-tea-leaf-dark">Secure Payment</h6>
                <small className="text-cinnamon-brown">100% secure payment</small>
              </div>
            </div>
          </div>
          <div className="col-md-3 text-center">
            <div className="d-flex align-items-center justify-content-center">
              <i className="fas fa-headset text-ceylon-green fs-3 me-3"></i>
              <div className="text-start">
                <h6 className="mb-0 text-tea-leaf-dark">24/7 Support</h6>
                <small className="text-cinnamon-brown">Dedicated support</small>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
import React, { useEffect, useState } from 'react';

import { baseURL } from '../../../utils/api';

const ProductForm = ({ product, categories, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    name: '',
    quantity: '',
    expireDate: '',
    buyingPrice: '',
    sellingPrice: '',
    categoryId: '',
    categoryName: '',
    image: null,
    isFeatured: false,
    description: '' // Added description field
  });

  const [imagePreview, setImagePreview] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name || '',
        quantity: product.quantity || '',
        expireDate: product.expireDate ? product.expireDate.split('T')[0] : '',
        buyingPrice: product.buyingPrice || '',
        sellingPrice: product.sellingPrice || '',
        categoryId: product.category?._id || '',
        categoryName: '',
        image: null,
        isFeatured: product.isFeatured || false,
        description: product.description || '' // Set description when editing
      });
      setImagePreview(product.image ? `${baseURL}${product.image.replace(/\\/g, '/')}` : '');
    }
  }, [product]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData(prev => ({ ...prev, image: file }));
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name || !formData.quantity || !formData.expireDate ||
        !formData.buyingPrice || !formData.sellingPrice) {
      alert('Please fill in all required fields');
      return;
    }

    if (!formData.categoryId && !formData.categoryName) {
      alert('Please select a category or enter a new category name');
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit(formData);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content border-0 shadow" style={{ borderRadius: '8px' }}>
          {/* Header */}
          <div className="modal-header border-0" style={{ backgroundColor: '#005B96' }}>
            <h5 className="modal-title text-white mb-0">
              <i className={`bi ${product ? 'bi-pencil' : 'bi-plus-circle'} me-2`}></i>
              {product ? 'Edit Product' : 'Add New Product'}
            </h5>
            <button type="button" className="btn-close btn-close-white" onClick={onCancel}></button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="modal-body p-4">
              {/* Product Name and Quantity */}
              <div className="row mb-3">
                <div className="col-md-8">
                  <label className="form-label" style={{ color: '#7B3F00', fontWeight: '600', fontSize: '14px' }}>
                    Product Name <span style={{ color: '#FFD700' }}>*</span>
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Enter product name"
                    style={{ border: '1px solid #F5F5DC', borderRadius: '6px', fontSize: '14px' }}
                    required
                  />
                </div>
                <div className="col-md-4">
                  <label className="form-label" style={{ color: '#7B3F00', fontWeight: '600', fontSize: '14px' }}>
                    Quantity <span style={{ color: '#FFD700' }}>*</span>
                  </label>
                  <input
                    type="number"
                    className="form-control"
                    name="quantity"
                    value={formData.quantity}
                    onChange={handleInputChange}
                    placeholder="0"
                    min="0"
                    style={{ border: '1px solid #F5F5DC', borderRadius: '6px', fontSize: '14px' }}
                    required
                  />
                </div>
              </div>

              {/* Pricing */}
              <div className="row mb-3">
                <div className="col-md-6">
                  <label className="form-label" style={{ color: '#7B3F00', fontWeight: '600', fontSize: '14px' }}>
                    Buying Price (£) <span style={{ color: '#FFD700' }}>*</span>
                  </label>
                  <input
                    type="number"
                    className="form-control"
                    name="buyingPrice"
                    value={formData.buyingPrice}
                    onChange={handleInputChange}
                    placeholder="0.00"
                    min="0"
                    step="0.01"
                    style={{ border: '1px solid #F5F5DC', borderRadius: '6px', fontSize: '14px' }}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label" style={{ color: '#7B3F00', fontWeight: '600', fontSize: '14px' }}>
                    Selling Price (£) <span style={{ color: '#FFD700' }}>*</span>
                  </label>
                  <input
                    type="number"
                    className="form-control"
                    name="sellingPrice"
                    value={formData.sellingPrice}
                    onChange={handleInputChange}
                    placeholder="0.00"
                    min="0"
                    step="0.01"
                    style={{ border: '1px solid #F5F5DC', borderRadius: '6px', fontSize: '14px' }}
                    required
                  />
                </div>
              </div>

              {/* Expire Date and Category */}
              <div className="row mb-3">
                <div className="col-md-6">
                  <label className="form-label" style={{ color: '#7B3F00', fontWeight: '600', fontSize: '14px' }}>
                    Expire Date <span style={{ color: '#FFD700' }}>*</span>
                  </label>
                  <input
                    type="date"
                    className="form-control"
                    name="expireDate"
                    value={formData.expireDate}
                    onChange={handleInputChange}
                    style={{ border: '1px solid #F5F5DC', borderRadius: '6px', fontSize: '14px' }}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label" style={{ color: '#7B3F00', fontWeight: '600', fontSize: '14px' }}>
                    Category
                  </label>
                  <select
                    className="form-select"
                    name="categoryId"
                    value={formData.categoryId}
                    onChange={handleInputChange}
                    style={{ border: '1px solid #F5F5DC', borderRadius: '6px', fontSize: '14px' }}
                  >
                    <option value="">Select Category</option>
                    {categories.map(category => (
                      <option key={category._id} value={category._id}>{category.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* New Category and Featured */}
              <div className="row mb-3">
                <div className="col-md-6">
                  <label className="form-label" style={{ color: '#7B3F00', fontWeight: '600', fontSize: '14px' }}>
                    Or Create New Category
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    name="categoryName"
                    value={formData.categoryName}
                    onChange={handleInputChange}
                    placeholder="New category name"
                    style={{ border: '1px solid #F5F5DC', borderRadius: '6px', fontSize: '14px' }}
                  />
                </div>
                <div className="col-md-6">
                  <div className="form-check mt-4 pt-2">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      name="isFeatured"
                      checked={formData.isFeatured}
                      onChange={handleInputChange}
                      style={{ border: '1px solid #7B3F00', backgroundColor: formData.isFeatured ? '#005B96' : 'white' }}
                    />
                    <label className="form-check-label" style={{ color: '#7B3F00', fontWeight: '600', fontSize: '14px' }}>
                      Featured Product
                    </label>
                    <small className="form-text text-muted d-block">
                      Featured products will be highlighted on the homepage
                    </small>
                  </div>
                </div>
              </div>

              {/* Product Description */}
              <div className="mb-3">
                <label className="form-label" style={{ color: '#7B3F00', fontWeight: '600', fontSize: '14px' }}>
                  Product Description
                </label>
                <textarea
                  className="form-control"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Enter product description"
                  rows="4"
                  style={{ border: '1px solid #F5F5DC', borderRadius: '6px', fontSize: '14px' }}
                ></textarea>
              </div>

              {/* Image Upload */}
              <div className="mb-3">
                <label className="form-label" style={{ color: '#7B3F00', fontWeight: '600', fontSize: '14px' }}>
                  Product Image
                </label>
                <input
                  type="file"
                  className="form-control"
                  accept="image/*"
                  onChange={handleImageChange}
                  style={{ border: '1px solid #F5F5DC', borderRadius: '6px', fontSize: '14px' }}
                />
                {imagePreview && (
                  <div className="mt-2">
                    <img src={imagePreview} alt="Preview" className="rounded" style={{ maxWidth: '150px', maxHeight: '150px', objectFit: 'cover' }} />
                  </div>
                )}
              </div>

              {/* Profit Display */}
              {formData.buyingPrice && formData.sellingPrice && (
                <div className="alert border-0 mb-0" style={{ backgroundColor: '#F5F5DC', color: '#7B3F00', borderRadius: '6px' }}>
                  <strong>Profit per unit: </strong>
                  ${(parseFloat(formData.sellingPrice) - parseFloat(formData.buyingPrice)).toFixed(2)}
                  {formData.quantity && (
                    <span className="ms-2">
                      | Total profit: ${((parseFloat(formData.sellingPrice) - parseFloat(formData.buyingPrice)) * parseInt(formData.quantity)).toFixed(2)}
                    </span>
                  )}
                </div>
              )}

            </div>

            {/* Footer */}
            <div className="modal-footer border-0" style={{ backgroundColor: '#FAF9F6' }}>
              <button type="button" className="btn px-4 py-2" onClick={onCancel} style={{ backgroundColor: 'transparent', color: '#7B3F00', border: '1px solid #7B3F00', borderRadius: '6px', fontWeight: '500', fontSize: '14px' }}>
                Cancel
              </button>
              <button type="submit" className="btn px-4 py-2" disabled={isSubmitting} style={{ backgroundColor: '#005B96', color: 'white', border: 'none', borderRadius: '6px', fontWeight: '500', fontSize: '14px' }}>
                {isSubmitting ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2"></span>
                    {product ? 'Updating...' : 'Adding...'}
                  </>
                ) : (
                  <>
                    <i className={`bi ${product ? 'bi-check-circle' : 'bi-plus-circle'} me-2`}></i>
                    {product ? 'Update Product' : 'Add Product'}
                  </>
                )}
              </button>
            </div>

          </form>
        </div>
      </div>
    </div>
  );
};

export default ProductForm;

// components/Management/CategoryForm.js

import React, { useEffect, useState } from 'react';

const CategoryForm = ({ category, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (category) {
      setFormData({
        name: category.name || '',
        description: category.description || ''
      });
    }
  }, [category]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      alert('Please enter a category name');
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
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content border-0 shadow" style={{ borderRadius: '8px' }}>
          {/* Header */}
          <div className="modal-header border-0" style={{ backgroundColor: '#005B96' }}>
            <h5 className="modal-title text-white mb-0">
              <i className={`bi ${category ? 'bi-pencil' : 'bi-plus-circle'} me-2`}></i>
              {category ? 'Edit Category' : 'Add New Category'}
            </h5>
            <button
              type="button"
              className="btn-close btn-close-white"
              onClick={onCancel}
            ></button>
          </div>
          
          <form onSubmit={handleSubmit}>
            <div className="modal-body p-4">
              <div className="mb-3">
                <label className="form-label" style={{ color: '#7B3F00', fontWeight: '600', fontSize: '14px' }}>
                  Category Name <span style={{ color: '#FFD700' }}>*</span>
                </label>
                <input
                  type="text"
                  className="form-control"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Enter category name"
                  style={{ 
                    border: '1px solid #F5F5DC',
                    borderRadius: '6px',
                    fontSize: '14px'
                  }}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label" style={{ color: '#7B3F00', fontWeight: '600', fontSize: '14px' }}>
                  Description
                </label>
                <textarea
                  className="form-control"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows={3}
                  placeholder="Optional description for this category"
                  style={{ 
                    border: '1px solid #F5F5DC',
                    borderRadius: '6px',
                    fontSize: '14px'
                  }}
                />
              </div>

              {/* Preview */}
              {formData.name && (
                <div className="alert border-0" style={{ 
                  backgroundColor: '#F5F5DC',
                  color: '#7B3F00',
                  borderRadius: '6px'
                }}>
                  <strong>Preview:</strong>
                  <div className="mt-2">
                    <span className="badge" style={{ 
                      backgroundColor: '#005B96', 
                      color: 'white',
                      fontSize: '12px'
                    }}>
                      {formData.name}
                    </span>
                    {formData.description && (
                      <div className="mt-1">
                        <small>{formData.description}</small>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="modal-footer border-0" style={{ backgroundColor: '#FAF9F6' }}>
              <button 
                type="button" 
                className="btn px-4 py-2" 
                onClick={onCancel}
                style={{
                  backgroundColor: 'transparent',
                  color: '#7B3F00',
                  border: '1px solid #7B3F00',
                  borderRadius: '6px',
                  fontWeight: '500',
                  fontSize: '14px'
                }}
              >
                Cancel
              </button>
              <button 
                type="submit" 
                className="btn px-4 py-2"
                disabled={isSubmitting}
                style={{
                  backgroundColor: '#005B96',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  fontWeight: '500',
                  fontSize: '14px'
                }}
              >
                {isSubmitting ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2"></span>
                    {category ? 'Updating...' : 'Creating...'}
                  </>
                ) : (
                  <>
                    <i className={`bi ${category ? 'bi-check-circle' : 'bi-plus-circle'} me-2`}></i>
                    {category ? 'Update Category' : 'Create Category'}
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

export default CategoryForm;
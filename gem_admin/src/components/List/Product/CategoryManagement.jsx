// components/Management/CategoryManagement.js

import React, { useEffect, useState } from 'react';

import CategoryForm from './CategoryForm';
import { categoryService } from '../../../services/categoryService';

const CategoryManagement = () => {
  const [categories, setCategories] = useState([]);
  const [editingCategory, setEditingCategory] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await categoryService.getCategories();
      setCategories(response.data);
    } catch (err) {
      setError('Failed to fetch categories');
      console.error('Error fetching categories:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddCategory = () => {
    setEditingCategory(null);
    setShowForm(true);
  };

  const handleEditCategory = (category) => {
    setEditingCategory(category);
    setShowForm(true);
  };

  const handleDeleteCategory = async (categoryId) => {
    if (window.confirm('Are you sure you want to delete this category?')) {
      try {
        await categoryService.deleteCategory(categoryId);
        setCategories(categories.filter(category => category._id !== categoryId));
      } catch (err) {
        setError('Failed to delete category');
        console.error('Error deleting category:', err);
      }
    }
  };

  const handleFormSubmit = async (categoryData) => {
    try {
      if (editingCategory) {
        const response = await categoryService.updateCategory(editingCategory._id, categoryData);
        setCategories(categories.map(category => 
          category._id === editingCategory._id ? response.data : category
        ));
      } else {
        const response = await categoryService.createCategory(categoryData);
        setCategories([...categories, response.data]);
      }
      
      setShowForm(false);
      setEditingCategory(null);
    } catch (err) {
      setError(editingCategory ? 'Failed to update category' : 'Failed to add category');
      console.error('Error submitting category:', err);
    }
  };

  const handleFormCancel = () => {
    setShowForm(false);
    setEditingCategory(null);
  };

  // Filter categories
  const filteredCategories = categories.filter(category =>
    category.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="d-flex justify-content-center py-5">
        <div className="spinner-border" style={{ color: '#7B3F00' }}>
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Statistics */}
      <div className="row g-3 mb-4">
        <div className="col-md-6">
          <div className="card border-0 h-100" style={{ backgroundColor: 'white', borderRadius: '8px' }}>
            <div className="card-body p-3">
              <div className="d-flex align-items-center">
                <div className="me-3" style={{ 
                  backgroundColor: '#7B3F00', 
                  color: 'white', 
                  width: '40px', 
                  height: '40px',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <i className="bi bi-tags"></i>
                </div>
                <div>
                  <h5 className="mb-0" style={{ color: '#7B3F00' }}>{categories.length}</h5>
                  <small className="text-muted">Total Categories</small>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="col-md-6">
          <div className="card border-0 h-100" style={{ backgroundColor: 'white', borderRadius: '8px' }}>
            <div className="card-body p-3">
              <div className="d-flex align-items-center">
                <div className="me-3" style={{ 
                  backgroundColor: '#FFD700', 
                  color: '#7B3F00', 
                  width: '40px', 
                  height: '40px',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <i className="bi bi-search"></i>
                </div>
                <div>
                  <h5 className="mb-0" style={{ color: '#7B3F00' }}>{filteredCategories.length}</h5>
                  <small className="text-muted">Search Results</small>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="card border-0 mb-4" style={{ backgroundColor: 'white', borderRadius: '8px' }}>
        <div className="card-body p-3">
          <div className="row g-3 align-items-center">
            <div className="col-md-8">
              <input
                type="text"
                className="form-control"
                placeholder="Search categories..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ borderRadius: '6px' }}
              />
            </div>

            <div className="col-md-4 text-end">
              <button
                className="btn px-4 py-2"
                onClick={handleAddCategory}
                disabled={showForm}
               style={{
                  backgroundColor: '#005B96',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  fontWeight: '500',
                  fontSize: '14px'
                }}
              >
                <i className="bi bi-plus me-2"></i>
                Add Category
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="alert alert-danger border-0 mb-4" style={{ borderRadius: '6px' }}>
          <i className="bi bi-exclamation-circle me-2"></i>
          {error}
          <button
            type="button"
            className="btn-close float-end"
            onClick={() => setError('')}
          ></button>
        </div>
      )}

      {/* Category Form Modal */}
      {showForm && (
        <CategoryForm
          category={editingCategory}
          onSubmit={handleFormSubmit}
          onCancel={handleFormCancel}
        />
      )}

      {/* Categories Table */}
      <div className="card border-0" style={{ backgroundColor: 'white', borderRadius: '8px' }}>
        <div className="card-body p-0">
          {filteredCategories.length === 0 ? (
            <div className="text-center py-5">
              <i className="bi bi-tags display-4 text-muted mb-3"></i>
              <h5 className="text-muted">No categories found</h5>
              <p className="text-muted">
                {searchTerm 
                  ? 'Try adjusting your search criteria'
                  : 'Add your first category to get started'
                }
              </p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead style={{ backgroundColor: '#F5F5DC' }}>
                  <tr>
                    <th className="border-0 py-3 ps-3">Name</th>
                    <th className="border-0 py-3">Description</th>
                    <th className="border-0 py-3">Created Date</th>
                    <th className="border-0 py-3 pe-3 text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCategories.map(category => (
                    <tr key={category._id}>
                      <td className="ps-3 py-3">
                        <div className="fw-medium" style={{ color: '#7B3F00' }}>
                          {category.name}
                        </div>
                      </td>
                      <td className="py-3 text-muted">
                        {category.description || 'No description'}
                      </td>
                      <td className="py-3 text-muted">
                        {new Date(category.createdAt).toLocaleDateString()}
                      </td>
                      <td className="pe-3 py-3 text-end">
                        <div className="btn-group btn-group-sm">
                          <button
                            className="btn btn-outline-secondary"
                            onClick={() => handleEditCategory(category)}
                            title="Edit"
                            style={{ borderRadius: '4px 0 0 4px' }}
                          >
                            <i className="bi bi-pencil"></i>
                          </button>
                          <button
                            className="btn btn-outline-danger"
                            onClick={() => handleDeleteCategory(category._id)}
                            title="Delete"
                            style={{ borderRadius: '0 4px 4px 0' }}
                          >
                            <i className="bi bi-trash"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CategoryManagement;
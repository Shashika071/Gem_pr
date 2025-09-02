// components/Management/ProductManagement.js

import React, { useEffect, useState } from 'react';

import ProductForm from './ProductForm';
import { baseURL } from '../../../utils/api';
import { categoryService } from '../../../services/categoryService';
import { productService } from '../../../services/productService';

const ProductManagement = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [editingProduct, setEditingProduct] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [productsRes, categoriesRes] = await Promise.all([
        productService.getProducts(),
        categoryService.getCategories()
      ]);
      
      setProducts(productsRes.data);
      setCategories(categoriesRes.data);
    } catch (err) {
      setError('Failed to fetch data');
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddProduct = () => {
    setEditingProduct(null);
    setShowForm(true);
  };

  const handleEditProduct = (product) => {
    setEditingProduct(product);
    setShowForm(true);
  };

  const handleDeleteProduct = async (productId) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await productService.deleteProduct(productId);
        setProducts(products.filter(product => product._id !== productId));
      } catch (err) {
        setError('Failed to delete product');
        console.error('Error deleting product:', err);
      }
    }
  };

  const handleFormSubmit = async (productData) => {
    try {
      if (editingProduct) {
        const response = await productService.updateProduct(editingProduct._id, productData);
        setProducts(products.map(product => 
          product._id === editingProduct._id ? response.data : product
        ));
      } else {
        const response = await productService.createProduct(productData);
        setProducts([...products, response.data]);
      }
      
      setShowForm(false);
      setEditingProduct(null);
    } catch (err) {
      setError(editingProduct ? 'Failed to update product' : 'Failed to add product');
      console.error('Error submitting product:', err);
    }
  };

  const handleFormCancel = () => {
    setShowForm(false);
    setEditingProduct(null);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  const formatCurrency = (amount) => {
    return `£${parseFloat(amount).toFixed(2)}`;
  };

  const isExpired = (dateString) => {
    return new Date(dateString) < new Date();
  };

  const isLowStock = (quantity) => {
    return quantity < 10;
  };

  // Filter products
  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !filterCategory || product.category?._id === filterCategory;
    return matchesSearch && matchesCategory;
  });

  // Statistics
  const stats = {
    total: products.length,
    expired: products.filter(p => isExpired(p.expireDate)).length,
    lowStock: products.filter(p => isLowStock(p.quantity)).length,
    totalValue: products.reduce((sum, p) => sum + (p.sellingPrice * p.quantity), 0)
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border" style={{ color: '#005B96' }}>
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-3 text-muted">Loading products...</p>
      </div>
    );
  }

  return (
    <div>
      {/* Statistics Cards */}
      <div className="row g-3 mb-4">
        <div className="col-md-3">
          <div className="card border-0 shadow-sm h-100" style={{ 
            backgroundColor: 'white',
            borderRadius: '8px',
            borderLeft: '4px solid #005B96'
          }}>
            <div className="card-body p-3">
              <div className="d-flex align-items-center justify-content-between">
                <div>
                  <h6 className="text-muted mb-1" style={{ fontSize: '12px' }}>Total Products</h6>
                  <h4 className="mb-0" style={{ color: '#005B96', fontWeight: '600' }}>{stats.total}</h4>
                </div>
                <i className="bi bi-box" style={{ fontSize: '24px', color: '#005B96' }}></i>
              </div>
            </div>
          </div>
        </div>
        
        <div className="col-md-3">
          <div className="card border-0 shadow-sm h-100" style={{ 
            backgroundColor: 'white',
            borderRadius: '8px',
            borderLeft: '4px solid #FFD700'
          }}>
            <div className="card-body p-3">
              <div className="d-flex align-items-center justify-content-between">
                <div>
                  <h6 className="text-muted mb-1" style={{ fontSize: '12px' }}>Expired Items</h6>
                  <h4 className="mb-0" style={{ color: '#FFD700', fontWeight: '600' }}>{stats.expired}</h4>
                </div>
                <i className="bi bi-exclamation-triangle" style={{ fontSize: '24px', color: '#FFD700' }}></i>
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card border-0 shadow-sm h-100" style={{ 
            backgroundColor: 'white',
            borderRadius: '8px',
            borderLeft: '4px solid #7B3F00'
          }}>
            <div className="card-body p-3">
              <div className="d-flex align-items-center justify-content-between">
                <div>
                  <h6 className="text-muted mb-1" style={{ fontSize: '12px' }}>Low Stock</h6>
                  <h4 className="mb-0" style={{ color: '#7B3F00', fontWeight: '600' }}>{stats.lowStock}</h4>
                </div>
                <i className="bi bi-arrow-down-circle" style={{ fontSize: '24px', color: '#7B3F00' }}></i>
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card border-0 shadow-sm h-100" style={{ 
            backgroundColor: 'white',
            borderRadius: '8px',
            borderLeft: '4px solid #005B96'
          }}>
            <div className="card-body p-3">
              <div className="d-flex align-items-center justify-content-between">
                <div>
                  <h6 className="text-muted mb-1" style={{ fontSize: '12px' }}>Total Value</h6>
                  <h4 className="mb-0" style={{ color: '#005B96', fontWeight: '600' }}>{formatCurrency(stats.totalValue)}</h4>
                </div>
                <i className="bi bi-currency-pound" style={{ fontSize: '24px', color: '#005B96' }}></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="card border-0 shadow-sm mb-4" style={{ 
        backgroundColor: 'white',
        borderRadius: '8px'
      }}>
        <div className="card-body p-3">
          <div className="row g-3 align-items-center">
            <div className="col-md-4">
              <div className="input-group">
                <span className="input-group-text border-0" style={{ backgroundColor: '#F5F5DC' }}>
                  <i className="bi bi-search" style={{ color: '#7B3F00' }}></i>
                </span>
                <input
                  type="text"
                  className="form-control border-0"
                  placeholder="Search products..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{ backgroundColor: '#F5F5DC', fontSize: '14px' }}
                />
              </div>
            </div>
            
            <div className="col-md-3">
              <select
                className="form-select border-0"
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                style={{ backgroundColor: '#F5F5DC', fontSize: '14px' }}
              >
                <option value="">All Categories</option>
                {categories.map(category => (
                  <option key={category._id} value={category._id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-md-5 text-end">
              <button
                className="btn px-4 py-2"
                onClick={handleAddProduct}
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
                <i className="bi bi-plus-circle me-2"></i>
                Add Product
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="alert border-0 mb-4" style={{ 
          backgroundColor: '#FFD700', 
          color: '#7B3F00',
          borderRadius: '6px'
        }}>
          <i className="bi bi-exclamation-circle me-2"></i>
          {error}
          <button
            type="button"
            className="btn-close float-end"
            onClick={() => setError('')}
          ></button>
        </div>
      )}

      {/* Product Form Modal */}
      {showForm && (
        <ProductForm
          product={editingProduct}
          categories={categories}
          onSubmit={handleFormSubmit}
          onCancel={handleFormCancel}
        />
      )}

      {/* Products Table */}
      <div className="card border-0 shadow-sm" style={{ 
        backgroundColor: 'white',
        borderRadius: '8px'
      }}>
        <div className="card-body p-0">
          {filteredProducts.length === 0 ? (
            <div className="text-center py-5">
              <i className="bi bi-box" style={{ fontSize: '48px', color: '#F5F5DC' }}></i>
              <p className="mt-3 text-muted">
                {searchTerm || filterCategory 
                  ? 'No products match your search criteria'
                  : 'No products found. Add your first product!'
                }
              </p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead style={{ backgroundColor: '#F5F5DC' }}>
                  <tr>
                    <th className="border-0 py-3 px-4" style={{ color: '#7B3F00', fontWeight: '600', fontSize: '13px' }}>
                      PRODUCT
                    </th>
                    <th className="border-0 py-3" style={{ color: '#7B3F00', fontWeight: '600', fontSize: '13px' }}>
                      STOCK
                    </th>
                    <th className="border-0 py-3" style={{ color: '#7B3F00', fontWeight: '600', fontSize: '13px' }}>
                      BUYING PRICE
                    </th>
                    <th className="border-0 py-3" style={{ color: '#7B3F00', fontWeight: '600', fontSize: '13px' }}>
                      SELLING PRICE
                    </th>
                    <th className="border-0 py-3" style={{ color: '#7B3F00', fontWeight: '600', fontSize: '13px' }}>
                      EXPIRY DATE
                    </th>
                    <th className="border-0 py-3" style={{ color: '#7B3F00', fontWeight: '600', fontSize: '13px' }}>
                      CATEGORY
                    </th>
                    <th className="border-0 py-3 px-4 text-end" style={{ color: '#7B3F00', fontWeight: '600', fontSize: '13px' }}>
                      ACTIONS
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map(product => (
                    <tr key={product._id} className="border-bottom">
                      <td className="px-4 py-3">
                        <div className="d-flex align-items-center">
                          <div className="flex-shrink-0 me-3">
                            {product.image ? (
                              <img 
                                src={`${baseURL}${product.image}`} 
                                alt={product.name}
                                className="rounded"
                                style={{ width: '40px', height: '40px', objectFit: 'cover' }}
                              />
                            ) : (
                              <div className="rounded d-flex align-items-center justify-content-center" 
                                   style={{ 
                                     width: '40px', 
                                     height: '40px', 
                                     backgroundColor: '#F5F5DC'
                                   }}>
                                <i className="bi bi-image" style={{ color: '#7B3F00' }}></i>
                              </div>
                            )}
                          </div>
                          <div>
                            <h6 className="mb-0" style={{ color: '#005B96', fontWeight: '600', fontSize: '14px' }}>
                              {product.name}
                            </h6>
                            <div className="d-flex gap-1 mt-1">
                              {isExpired(product.expireDate) && (
                                <span className="badge" style={{ 
                                  backgroundColor: '#FFD700', 
                                  color: '#7B3F00',
                                  fontSize: '10px'
                                }}>
                                  Expired
                                </span>
                              )}
                              {isLowStock(product.quantity) && !isExpired(product.expireDate) && (
                                <span className="badge" style={{ 
                                  backgroundColor: '#7B3F00', 
                                  color: 'white',
                                  fontSize: '10px'
                                }}>
                                  Low Stock
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3">
                        <span className="badge" style={{
                          backgroundColor: isLowStock(product.quantity) ? '#FFD700' : '#005B96',
                          color: isLowStock(product.quantity) ? '#7B3F00' : 'white',
                          fontSize: '12px'
                        }}>
                          {product.quantity}
                        </span>
                      </td>
                      <td className="py-3" style={{ color: '#7B3F00', fontWeight: '500', fontSize: '14px' }}>
                        {formatCurrency(product.buyingPrice)}
                      </td>
                      <td className="py-3" style={{ color: '#005B96', fontWeight: '600', fontSize: '14px' }}>
                        {formatCurrency(product.sellingPrice)}
                      </td>
                      <td className="py-3" style={{ 
                        color: isExpired(product.expireDate) ? '#FFD700' : '#7B3F00',
                        fontWeight: '500',
                        fontSize: '14px'
                      }}>
                        {formatDate(product.expireDate)}
                      </td>
                      <td className="py-3">
                        {product.category?.name && (
                          <span className="badge" style={{ 
                            backgroundColor: '#F5F5DC', 
                            color: '#7B3F00',
                            fontSize: '11px'
                          }}>
                            {product.category.name}
                          </span>
                        )}
                        {product.isFeatured && (
  <span className="badge" style={{ 
    backgroundColor: '#FFD700', 
    color: '#7B3F00',
    fontSize: '10px'
  }}>
    Featured
  </span>
)}
                      </td>
                      <td className="px-4 py-3 text-end">
                        <div className="btn-group btn-group-sm">
                          <button
                            className="btn btn-sm"
                            onClick={() => handleEditProduct(product)}
                            title="Edit product"
                            style={{ 
                              color: '#005B96',
                              backgroundColor: 'transparent',
                              border: '1px solid #005B96'
                            }}
                          >
                            <i className="bi bi-pencil"></i>
                          </button>
                          <button
                            className="btn btn-sm"
                            onClick={() => handleDeleteProduct(product._id)}
                            title="Delete product"
                            style={{ 
                              color: '#7B3F00',
                              backgroundColor: 'transparent',
                              border: '1px solid #7B3F00'
                            }}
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

export default ProductManagement;
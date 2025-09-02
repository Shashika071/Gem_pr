import 'react-toastify/dist/ReactToastify.css';

import React, { useEffect, useState } from 'react';
import { ToastContainer, toast } from 'react-toastify';
import { api, baseURL } from '../../utils/api';
import { useLocation, useNavigate } from 'react-router-dom';

import { useCart } from '../../App';

const FilterProducts = () => {
    const [products, setProducts] = useState([]);
    const [filteredProducts, setFilteredProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [addingProductId, setAddingProductId] = useState(null);
    const [showFilters, setShowFilters] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();
    const { addToCart } = useCart();

    // Filter states
    const [categories, setCategories] = useState([]);
    const [selectedCategories, setSelectedCategories] = useState([]);
    const [priceRange, setPriceRange] = useState([0, 1000]);
    const [sortOption, setSortOption] = useState('featured');

    useEffect(() => {
        const fetchProducts = async () => {
        try {
            // Get search query from URL
            const searchParams = new URLSearchParams(location.search);
            const searchQuery = searchParams.get('search');
            
            let url = '/user/products';
            if (searchQuery) {
            url = `/user/products?search=${encodeURIComponent(searchQuery)}`;
            }
            
            const response = await api.get(url);
            if (response.data.success) {
            const productsData = response.data.data;
            setProducts(productsData);
            setFilteredProducts(productsData);
            
            // Extract unique categories from category objects
            const uniqueCategories = [...new Set(productsData
                .map(product => product.category?.name)
                .filter(categoryName => categoryName && typeof categoryName === 'string')
            )];
            setCategories(uniqueCategories);
            
            // Set max price for range slider
            const maxPrice = Math.max(...productsData.map(product => product.sellingPrice), 1000);
            setPriceRange([0, maxPrice]);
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

    // Apply filters whenever filter criteria change
    useEffect(() => {
        let filtered = [...products];
        
        // Category filter
        if (selectedCategories.length > 0) {
        filtered = filtered.filter(product => 
            product.category?.name && selectedCategories.includes(product.category.name)
        );
        }
        
        // Price range filter
        filtered = filtered.filter(product => 
        product.sellingPrice >= priceRange[0] && product.sellingPrice <= priceRange[1]
        );
        
        // Sort products
        switch(sortOption) {
        case 'priceLowToHigh':
            filtered.sort((a, b) => a.sellingPrice - b.sellingPrice);
            break;
        case 'priceHighToLow':
            filtered.sort((a, b) => b.sellingPrice - a.sellingPrice);
            break;
        case 'rating':
            filtered.sort((a, b) => (b.rating || 0) - (a.rating || 0));
            break;
        default:
            // Default sorting (featured)
            break;
        }
        
        setFilteredProducts(filtered);
    }, [products, selectedCategories, priceRange, sortOption]);

    const handleCategoryChange = (category) => {
        if (selectedCategories.includes(category)) {
        setSelectedCategories(selectedCategories.filter(c => c !== category));
        } else {
        setSelectedCategories([...selectedCategories, category]);
        }
    };

    const handlePriceRangeChange = (e, index) => {
        const newPriceRange = [...priceRange];
        newPriceRange[index] = parseInt(e.target.value);
        setPriceRange(newPriceRange);
    };

    const clearAllFilters = () => {
        setSelectedCategories([]);
        const maxPrice = Math.max(...products.map(product => product.sellingPrice), 1000);
        setPriceRange([0, maxPrice]);
        setSortOption('featured');
    };

    const handleClearSearch = () => {
        navigate('/products');
    };

    // Function to handle quick add to cart
    const handleQuickAddToCart = async (product, e) => {
        e.stopPropagation();
        setAddingProductId(product._id);
        
        setTimeout(() => {
        addToCart(product);
        setAddingProductId(null);
        toast.success(`${product.name} added to cart!`, {
            position: "top-right",
            autoClose: 2000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            theme: "colored",
        });
        }, 300);
    };

    // Display search results message
    const searchParams = new URLSearchParams(location.search);
    const searchQuery = searchParams.get('search');

    if (loading) {
        return (
        <section className="py-3 w-100" style={{ backgroundColor: '#FAF9F6' }}>
            <div className="container">
            <div className="text-center">
                <div className="spinner-border" style={{ color: '#3A6B35' }} role="status">
                <span className="visually-hidden">Loading...</span>
                </div>
                <p className="mt-2" style={{ color: '#1C3C29' }}>Loading products...</p>
            </div>
            </div>
        </section>
        );
    }

    if (error) {
        return (
        <section className="py-3 w-100" style={{ backgroundColor: '#FAF9F6' }}>
            <div className="container">
            <div className="text-center">
                <div className="alert alert-danger border-0 shadow-sm d-inline-block" style={{ backgroundColor: 'rgba(220, 53, 69, 0.1)' }}>
                {error}
                </div>
            </div>
            </div>
        </section>
        );
    }

    return (
        <section className="py-3 w-100" style={{ backgroundColor: '#FAF9F6', minHeight: '40vh' }}>
        {/* Header */}
        <div className="container">
            <div className="text-center mb-3">
            <h2 className="fw-bold mb-1" style={{ color: '#1C3C29', fontSize: '2rem' }}>
                {searchQuery ? `Search Results for "${searchQuery}"` : 'All Products'}
            </h2>
            <p style={{ color: '#3A6B35', fontSize: '1rem', marginBottom: '0.5rem' }}>
                {searchQuery 
                ? `Found ${filteredProducts.length} product${filteredProducts.length !== 1 ? 's' : ''}`
                : 'Discover our full range of premium products'
                }
            </p>
            
            <div className="mx-auto" style={{ 
                width: '60px', 
                height: '3px', 
                background: 'linear-gradient(90deg, #3A6B35, #FFD700)', 
                borderRadius: '2px'
            }}></div>
            </div>
        </div>

        {/* Filter and Sort Controls */}
        <div className="container mb-4">
            <div className="row">
            <div className="col-md-3 d-none d-md-block">
                {/* Filter sidebar for desktop */}
                <div className="card shadow-sm border-0">
                <div className="card-header bg-white">
                    <h5 className="mb-0" style={{ color: '#1C3C29' }}>Filters</h5>
                </div>
                <div className="card-body">
                    {/* Categories filter */}
                    <div className="mb-3">
                    <h6 className="fw-bold" style={{ color: '#3A6B35' }}>Categories</h6>
                    {categories.map(category => (
                        <div key={category} className="form-check">
                        <input
                            className="form-check-input"
                            type="checkbox"
                            checked={selectedCategories.includes(category)}
                            onChange={() => handleCategoryChange(category)}
                            id={`category-${category}`}
                        />
                        <label className="form-check-label" htmlFor={`category-${category}`}>
                            {category}
                        </label>
                        </div>
                    ))}
                    </div>

                    {/* Price range filter */}
                    <div className="mb-3">
                    <h6 className="fw-bold" style={{ color: '#3A6B35' }}>Price Range</h6>
                    <div className="d-flex justify-content-between">
                        <span>${priceRange[0]}</span>
                        <span>${priceRange[1]}</span>
                    </div>
                    <input
                        type="range"
                        className="form-range"
                        min="0"
                        max={Math.max(...products.map(product => product.sellingPrice), 1000)}
                        value={priceRange[0]}
                        onChange={(e) => handlePriceRangeChange(e, 0)}
                    />
                    <input
                        type="range"
                        className="form-range"
                        min="0"
                        max={Math.max(...products.map(product => product.sellingPrice), 1000)}
                        value={priceRange[1]}
                        onChange={(e) => handlePriceRangeChange(e, 1)}
                    />
                    </div>

                    {/* Clear filters button */}
                    <button
                    className="btn btn-outline-secondary w-100"
                    onClick={clearAllFilters}
                    >
                    Clear All Filters
                    </button>
                </div>
                </div>
            </div>

            <div className="col-md-9">
                {/* Sort and filter controls */}
                <div className="d-flex justify-content-between align-items-center mb-3">
                <div className="d-flex">
                    <button
                    className="btn btn-outline-secondary me-2 d-md-none"
                    onClick={() => setShowFilters(!showFilters)}
                    >
                    {showFilters ? 'Hide Filters' : 'Show Filters'}
                    </button>
                    
                    <div className="dropdown">
                    <button
                        className="btn btn-outline-secondary dropdown-toggle"
                        type="button"
                        id="sortDropdown"
                        data-bs-toggle="dropdown"
                        aria-expanded="false"
                    >
                        Sort by: {sortOption === 'featured' ? 'Featured' : 
                                sortOption === 'priceLowToHigh' ? 'Price: Low to High' :
                                sortOption === 'priceHighToLow' ? 'Price: High to Low' : 'Rating'}
                    </button>
                    <ul className="dropdown-menu" aria-labelledby="sortDropdown">
                        <li>
                        <button
                            className="dropdown-item"
                            onClick={() => setSortOption('featured')}
                        >
                            Featured
                        </button>
                        </li>
                        <li>
                        <button
                            className="dropdown-item"
                            onClick={() => setSortOption('priceLowToHigh')}
                        >
                            Price: Low to High
                        </button>
                        </li>
                        <li>
                        <button
                            className="dropdown-item"
                            onClick={() => setSortOption('priceHighToLow')}
                        >
                            Price: High to Low
                        </button>
                        </li>
                        <li>
                        <button
                            className="dropdown-item"
                            onClick={() => setSortOption('rating')}
                        >
                            Rating
                        </button>
                        </li>
                    </ul>
                    </div>
                </div>
                
                <div>
                    <span style={{ color: '#3A6B35' }}>
                    {filteredProducts.length} product{filteredProducts.length !== 1 ? 's' : ''}
                    </span>
                    {searchQuery && (
                    <button
                        className="btn btn-outline-danger btn-sm ms-2"
                        onClick={handleClearSearch}
                    >
                        Clear Search
                    </button>
                    )}
                </div>
                </div>

                {/* Mobile filters dropdown */}
                {showFilters && (
                <div className="card shadow-sm border-0 mb-3 d-md-none">
                    <div className="card-body">
                    {/* Categories filter */}
                    <div className="mb-3">
                        <h6 className="fw-bold" style={{ color: '#3A6B35' }}>Categories</h6>
                        {categories.map(category => (
                        <div key={category} className="form-check">
                            <input
                            className="form-check-input"
                            type="checkbox"
                            checked={selectedCategories.includes(category)}
                            onChange={() => handleCategoryChange(category)}
                            id={`mobile-category-${category}`}
                            />
                            <label className="form-check-label" htmlFor={`mobile-category-${category}`}>
                            {category}
                            </label>
                        </div>
                        ))}
                    </div>

                    {/* Price range filter */}
                    <div className="mb-3">
                        <h6 className="fw-bold" style={{ color: '#3A6B35' }}>Price Range</h6>
                        <div className="d-flex justify-content-between">
                        <span>${priceRange[0]}</span>
                        <span>${priceRange[1]}</span>
                        </div>
                        <input
                        type="range"
                        className="form-range"
                        min="0"
                        max={Math.max(...products.map(product => product.sellingPrice), 1000)}
                        value={priceRange[0]}
                        onChange={(e) => handlePriceRangeChange(e, 0)}
                        />
                        <input
                        type="range"
                        className="form-range"
                        min="0"
                        max={Math.max(...products.map(product => product.sellingPrice), 1000)}
                        value={priceRange[1]}
                        onChange={(e) => handlePriceRangeChange(e, 1)}
                        />
                    </div>

                    {/* Clear filters button */}
                    <button
                        className="btn btn-outline-secondary w-100"
                        onClick={clearAllFilters}
                    >
                        Clear All Filters
                    </button>
                    </div>
                </div>
                )}

                {/* Products Grid */}
                {filteredProducts.length === 0 && !loading ? (
                <div className="text-center py-5">
                    <h4 style={{ color: '#3A6B35' }}>No products found</h4>
                    {searchQuery ? (
                    <div>
                        <p style={{ color: '#3A6B35' }}>Try a different search term or browse all products.</p>
                        <button
                        className="btn btn-primary me-2"
                        onClick={handleClearSearch}
                        >
                        Browse All Products
                        </button>
                    </div>
                    ) : (
                    <p style={{ color: '#3A6B35' }}>Try adjusting your filters.</p>
                    )}
                    <button
                    className="btn btn-outline-secondary"
                    onClick={clearAllFilters}
                    >
                    Clear Filters
                    </button>
                </div>
                ) : (
               <div className="row g-3">
  {filteredProducts.map((product) => (
    <div key={product._id} className="col-xl-3 col-lg-4 col-md-6 col-sm-12">
      <div
        className="position-relative shadow-sm"
        style={{
          borderRadius: '12px',
          transition: 'all 0.3s ease',
          height: '220px',
          background: product.image
            ? `url(${encodeURI(
                `${baseURL}${product.image.replace(/\\/g, '/')}`
              )})`
            : '#F5F5F5',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          cursor: 'pointer',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-4px) scale(1.02)';
          e.currentTarget.style.boxShadow = '0 8px 20px rgba(0,0,0,0.15)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0) scale(1)';
          e.currentTarget.style.boxShadow = '0 4px 10px rgba(0,0,0,0.05)';
        }}
        onClick={() => navigate(`/product/${product._id}`)}
      >
        {/* Quick Add Button */}
        <div
          className="position-absolute top-0 end-0 m-2"
          onClick={(e) => handleQuickAddToCart(product, e)}
          style={{
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            backgroundColor: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            transition: 'all 0.25s ease',
            boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
            zIndex: 10,
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#3A6B35';
            e.currentTarget.querySelector('span').style.color = '#fff';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#fff';
            e.currentTarget.querySelector('span').style.color = '#3A6B35';
          }}
        >
          {addingProductId === product._id ? (
            <div className="spinner-border spinner-border-sm" style={{ color: '#3A6B35' }} role="status">
              <span className="visually-hidden">Adding...</span>
            </div>
          ) : (
            <span style={{ color: '#3A6B35', fontSize: '18px', fontWeight: 'bold' }}>+</span>
          )}
        </div>

        {/* Product Info (bottom) */}
        <div className="position-absolute bottom-0 start-0 w-100 p-3" style={{ background: 'rgba(255,255,255,0.85)', borderRadius: '0 0 12px 12px' }}>
          <h6
            className="fw-bold mb-1 text-truncate"
            style={{
              color: '#1C3C29',
              fontSize: '1rem',
            }}
          >
            {product.name}
          </h6>

          <div className="d-flex justify-content-between align-items-center">
            <span
              className="fw-bold px-2 py-1 rounded-pill"
              style={{
                backgroundColor: '#FFD700',
                color: '#1C3C29',
                fontSize: '0.85rem',
              }}
            >
              ${product.sellingPrice}
            </span>

            <button
              className="btn btn-sm fw-semibold"
              style={{
                background: '#3A6B35',
                color: '#fff',
                borderRadius: '20px',
                fontSize: '0.8rem',
                padding: '4px 10px',
                transition: 'all 0.3s ease',
              }}
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/product/${product._id}`);
              }}
              onMouseEnter={(e) => {
                e.target.style.background = '#2c4f28';
              }}
              onMouseLeave={(e) => {
                e.target.style.background = '#3A6B35';
              }}
            >
              🛒 View
            </button>
          </div>
        </div>
      </div>
    </div>
  ))}
</div>

                )}
            </div>
            </div>
        </div>

        <ToastContainer />
        </section>
    );
    };

    export default FilterProducts;
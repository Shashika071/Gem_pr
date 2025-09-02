// App.jsx
import './App.css';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { Route, BrowserRouter as Router, Routes } from 'react-router-dom';

import AboutUs from './components/About&Contact/AboutUs';
import AllProducts from './components/AllProducts/AllProducts';
import Cart from './components/Cart/Cart';
import Checkout from './components/Checkout/Checkout';
import Contact from './components/About&Contact/Contact';
import FeaturedProducts from './components/FeaturedProducts/FeaturedProducts';
import FeaturesSection from './components/FeaturesSection/FeaturesSection';
import FilterProducts from './components/FilterProducts/FilterProducts';
import Footer from './components/Footer/Footer';
import HeroSection from './components/HeroSection/HeroSection';
import Navbar from './components/Navbar/Navbar';
import OrderHistory from './components/Orders/OrderHistory';
import ProductDetails from './components/ProductDetails/ProductDetails';
import Profile from './components/Profile/Profile';
import Testimonials from './components/Testimonials/Testimonials';
import cartService from './services/cartService';

export const CartContext = createContext();
 
export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

const App = () => {
  const [cartItems, setCartItems] = useState([]);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [compareCount, setCompareCount] = useState(0);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (token && userData) {
      setIsLoggedIn(true);
      setUser(JSON.parse(userData));
    }
  }, []);

  // Load products with availability info
  useEffect(() => {
    const loadProducts = async () => {
      try {
        const result = await cartService.getProductsWithAvailability();
        if (result.success) {
          setProducts(result.data);
        } else {
          // Fallback to regular products API
          try {
            const response = await fetch('/api/products');
            if (response.ok) {
              const data = await response.json();
              if (data.success) {
                const productsWithDefaultAvailability = data.data.map(product => ({
                  ...product,
                  available: product.quantity,
                  reserved: 0
                }));
                setProducts(productsWithDefaultAvailability);
              }
            }
          } catch (error) {
            console.error('Error loading products:', error);
          }
        }
      } catch (error) {
        console.error('Error loading products with availability:', error);
      } finally {
        setIsLoading(false);
      }
    };
    
    loadProducts();
  }, []);

  // Load cart from localStorage on component mount - DO NOT RELEASE ITEMS
  useEffect(() => {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      const parsedCart = JSON.parse(savedCart);
      setCartItems(parsedCart);
      console.log('Cart loaded from localStorage:', parsedCart.length, 'items');
      
      // CRITICAL FIX: DO NOT release items on page load
      // This preserves reserved quantities in the database
      // Only try to re-reserve items if they're not already reserved
      if (parsedCart.length > 0) {
        revalidateCartItems(parsedCart);
      }
    }
  }, []);

  // Function to revalidate cart items on page load
  const revalidateCartItems = async (cartItems) => {
    try {
      // Check if items are still available
      const itemsToCheck = cartItems.map(item => ({
        productId: item._id,
        quantity: item.cartQuantity || 1
      }));
      
      const availabilityCheck = await cartService.checkAvailability(itemsToCheck);
      
      if (availabilityCheck.success) {
        // All items are still available, no need to do anything
        console.log('Cart items are still available');
      } else {
        // Some items are no longer available, remove them from cart
        console.warn('Some cart items are no longer available');
        removeUnavailableItems(cartItems, availabilityCheck.data);
      }
    } catch (error) {
      console.error('Error revalidating cart items:', error);
    }
  };

  // Remove unavailable items from cart
  const removeUnavailableItems = (cartItems, availabilityData) => {
    const availableItems = cartItems.filter((item, index) => {
      const availability = availabilityData[index];
      return availability && availability.available;
    });
    
    if (availableItems.length !== cartItems.length) {
      setCartItems(availableItems);
      alert('Some items in your cart are no longer available and have been removed.');
    }
  };

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    if (cartItems.length > 0) {
      localStorage.setItem('cart', JSON.stringify(cartItems));
      console.log('Cart saved to localStorage:', cartItems.length, 'items');
    } else {
      localStorage.removeItem('cart');
      console.log('Cart cleared from localStorage');
    }
  }, [cartItems]);

  // Calculate total cart count
  const cartCount = cartItems.reduce((total, item) => total + (item.cartQuantity || 1), 0);

  // Function to add item to cart
  const addToCart = async (product) => {
    const quantityToAdd = product.cartQuantity || 1;
    
    // First check availability
    const availabilityCheck = await cartService.checkAvailability([
      { productId: product._id, quantity: quantityToAdd }
    ]);
    
    if (!availabilityCheck.success || !availabilityCheck.data[0].available) {
      const availableQty = availabilityCheck.data[0]?.availableQuantity || 0;
      alert(`Sorry, only ${availableQty} items available`);
      return false;
    }
    
    // Reserve the product
    const reservation = await cartService.reserveProducts([
      { productId: product._id, quantity: quantityToAdd }
    ]);
    
    if (reservation.success) {
      // Update local cart
      setCartItems(prevCart => {
        const existingItem = prevCart.find(item => item._id === product._id);
        
        let newCart;
        if (existingItem) {
          newCart = prevCart.map(item =>
            item._id === product._id
              ? { 
                  ...item, 
                  cartQuantity: (item.cartQuantity || 1) + quantityToAdd 
                }
              : item
          );
        } else {
          newCart = [...prevCart, { 
            ...product, 
            cartQuantity: quantityToAdd 
          }];
        }
        
        return newCart;
      });
      
      return true;
    } else {
      alert('Failed to add item to cart. Please try again.');
      return false;
    }
  };

  // Function to remove item from cart
  const removeFromCart = async (productId) => {
    const itemToRemove = cartItems.find(item => item._id === productId);
    if (!itemToRemove) return;
    
    const quantityToRelease = itemToRemove.cartQuantity || 1;
    
    // Release the reserved products
    await cartService.releaseProducts([
      { productId, quantity: quantityToRelease }
    ]);
    
    // Update local cart
    setCartItems(prevCart => {
      return prevCart.filter(item => item._id !== productId);
    });
  };

  // Function to update item quantity in cart
  const updateCartQuantity = async (productId, newQuantity) => {
    if (newQuantity < 1) {
      removeFromCart(productId);
      return;
    }
    
    const existingItem = cartItems.find(item => item._id === productId);
    if (!existingItem) return;
    
    const oldQuantity = existingItem.cartQuantity || 1;
    const quantityDifference = newQuantity - oldQuantity;
    
    if (quantityDifference > 0) {
      // Need to reserve more items
      const reservation = await cartService.reserveProducts([
        { productId, quantity: quantityDifference }
      ]);
      
      if (!reservation.success) {
        alert('Failed to update quantity. Not enough stock available.');
        return;
      }
    } else if (quantityDifference < 0) {
      // Need to release some items
      await cartService.releaseProducts([
        { productId, quantity: -quantityDifference }
      ]);
    }
    
    // Update local cart
    setCartItems(prevCart => {
      return prevCart.map(item => 
        item._id === productId ? { ...item, cartQuantity: newQuantity } : item
      );
    });
  };

  // Function to clear entire cart
  const clearCart = async () => {
    // Release all reserved products
    if (cartItems.length > 0) {
      const itemsToRelease = cartItems.map(item => ({
        productId: item._id,
        quantity: item.cartQuantity || 1
      }));
      
      await cartService.releaseProducts(itemsToRelease);
    }
    
    // Clear local cart
    setCartItems([]);
  };

  // Handle checkout process
  const handleCheckout = async () => {
    if (cartItems.length === 0) {
      alert('Your cart is empty');
      return;
    }
    
    try {
      // Convert cart items to purchase format
      const purchaseItems = cartItems.map(item => ({
        productId: item._id,
        quantity: item.cartQuantity || 1
      }));
      
      // Update inventory after purchase
      const result = await cartService.updateAfterPurchase(purchaseItems);
      
      if (result.success) {
        // Clear the cart
        setCartItems([]);
        alert('Purchase completed successfully!');
        
        // Refresh products to get updated availability
        const productsResult = await cartService.getProductsWithAvailability();
        if (productsResult.success) {
          setProducts(productsResult.data);
        }
      } else {
        alert('Failed to complete purchase. Please try again.');
      }
    } catch (error) {
      console.error('Checkout error:', error);
      alert('An error occurred during checkout. Please try again.');
    }
  };

  // Login/Logout handlers
  const handleLogin = (userData) => {
    setIsLoggedIn(true);
    setUser(userData);
  };

  const handleLogout = async () => {
    // Release all reserved products on logout
    if (cartItems.length > 0) {
      const itemsToRelease = cartItems.map(item => ({
        productId: item._id,
        quantity: item.cartQuantity || 1
      }));
      
      await cartService.releaseProducts(itemsToRelease);
    }
    
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setIsLoggedIn(false);
    setUser(null);
    setCartItems([]);
  };

  // Handle page unload - ONLY release items on tab close (not refresh)
  useEffect(() => {
    // Use sessionStorage to detect page refresh vs tab close
    const handleBeforeUnload = (event) => {
      // Set a flag that will persist during page refresh
      sessionStorage.setItem('isRefreshing', 'true');
      
      // Only release items if this is likely a tab close (not refresh)
      // We'll check this after a short delay
      setTimeout(() => {
        if (!sessionStorage.getItem('isRefreshing')) {
          // This is likely a tab close, release items
          if (cartItems.length > 0) {
            const itemsToRelease = cartItems.map(item => ({
              productId: item._id,
              quantity: item.cartQuantity || 1
            }));
            
            const blob = new Blob([JSON.stringify({ items: itemsToRelease })], {
              type: 'application/json'
            });
            
            navigator.sendBeacon('/api/cart/release', blob);
          }
        }
      }, 100);
    };

    const handleLoad = () => {
      // Clear the refresh flag when page loads
      sessionStorage.removeItem('isRefreshing');
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    window.addEventListener('load', handleLoad);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.removeEventListener('load', handleLoad);
    };
  }, [cartItems]);

  // Cart context value
  const cartContextValue = {
    cartItems,
    cartCount,
    addToCart,
    removeFromCart,
    updateCartQuantity,
    clearCart,
    handleCheckout,
    isLoading
  };

  return (
    <CartContext.Provider value={cartContextValue}>
      <Router>
        <div className="min-vh-100">
          {/* Bootstrap CSS */}
          <link 
            href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" 
            rel="stylesheet" 
          />
          
          {/* Font Awesome Icons */}
          <link 
            rel="stylesheet" 
            href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css" 
          />
          
          <Navbar 
            wishlistCount={wishlistCount}
            compareCount={compareCount}
            onLoginClick={handleLogin}
            isLoggedIn={isLoggedIn}
            onLogoutClick={handleLogout}
            onLoginSuccess={handleLogin} 
          />
         
          <Routes>
            <Route path="/" element={
              <>
                <HeroSection />
                <FeaturedProducts products={products} />
                <AllProducts products={products} />
                <Testimonials />
                <FeaturesSection />
              </>
            } />
            <Route path="/products" element={<FilterProducts products={products} />} />
            <Route path="/product/:id" element={<ProductDetails products={products} />} />
           <Route path="/cart" element={<Cart onLoginSuccess={handleLogin} onRegisterSuccess={handleLogin} />} 
/>          <Route path="/checkout" element={<Checkout />} /> 
             <Route path="/my-orders" element={<OrderHistory />} />
              <Route path="/about" element={<AboutUs />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/account" element=  {<Profile /> } />
          </Routes>
          
          <Footer />
        </div>
      </Router>
    </CartContext.Provider>
  );
};

export default App;
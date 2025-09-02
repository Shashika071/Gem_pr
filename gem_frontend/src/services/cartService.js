// services/cartService.js

import { api } from "../utils/api";

const cartService = {
  // Check availability before adding to cart
  checkAvailability: async (items) => {
    try {
      const response = await api.post('/cart/check-availability', { items });
      return response.data;
    } catch (error) {
      console.error('Error checking availability:', error);
      return { 
        success: false, 
        message: error.response?.data?.message || 'Network error' 
      };
    }
  },
  
  // Reserve products when added to cart
  reserveProducts: async (items) => {
    try {
      const response = await api.post('/cart/reserve', { items });
      return response.data;
    } catch (error) {
      console.error('Error reserving products:', error);
      return { 
        success: false, 
        message: error.response?.data?.message || 'Network error' 
      };
    }
  },
  
  // Release products when removed from cart
  releaseProducts: async (items) => {
    try {
      const response = await api.post('/cart/release', { items });
      return response.data;
    } catch (error) {
      console.error('Error releasing products:', error);
      return { 
        success: false, 
        message: error.response?.data?.message || 'Network error' 
      };
    }
  },
  
  // Update after purchase
  updateAfterPurchase: async (items) => {
    try {
      const response = await api.post('/cart/update-after-purchase', { items });
      return response.data;
    } catch (error) {
      console.error('Error updating after purchase:', error);
      return { 
        success: false, 
        message: error.response?.data?.message || 'Network error' 
      };
    }
  },
  
  // Get product availability
  getProductAvailability: async (productId) => {
    try {
      const response = await api.get(`/cart/availability/${productId}`);
      return response.data;
    } catch (error) {
      console.error('Error getting availability:', error);
      return { 
        success: false, 
        message: error.response?.data?.message || 'Network error' 
      };
    }
  },

  // Get all products with availability info
  getProductsWithAvailability: async () => {
    try {
      const response = await api.get('/cart/products-with-availability');
      return response.data;
    } catch (error) {
      console.error('Error getting products with availability:', error);
      return { 
        success: false, 
        message: error.response?.data?.message || 'Network error' 
      };
    }
  }
};

export default cartService;
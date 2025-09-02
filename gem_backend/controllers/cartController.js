// controllers/cartController.js

import Product from '../models/Product.js';
import mongoose from 'mongoose';

// Check product availability and reserve items
export const checkAvailability = async (req, res) => {
  try {
    const { items } = req.body; // Array of { productId, quantity }
    
    const availabilityResults = [];
    const insufficientStock = [];
    
    for (const item of items) {
      const product = await Product.findById(item.productId);
      
      if (!product) {
        availabilityResults.push({
          productId: item.productId,
          available: false,
          message: 'Product not found'
        });
        continue;
      }
      
      const availableQuantity = product.quantity - product.reserved;
      const isAvailable = availableQuantity >= item.quantity;
      
      availabilityResults.push({
        productId: item.productId,
        available: isAvailable,
        availableQuantity,
        requestedQuantity: item.quantity
      });
      
      if (!isAvailable) {
        insufficientStock.push({
          productId: item.productId,
          name: product.name,
          available: availableQuantity,
          requested: item.quantity
        });
      }
    }
    
    if (insufficientStock.length > 0) {
      return res.status(200).json({
        success: false,
        message: 'Some items have insufficient stock',
        data: availabilityResults,
        insufficientStock
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'All items are available',
      data: availabilityResults
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Reserve products (when added to cart)
export const reserveProducts = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  
  try {
    const { items } = req.body; // Array of { productId, quantity }
    
    const reservationResults = [];
    const failedReservations = [];
    
    for (const item of items) {
      try {
        const product = await Product.findById(item.productId).session(session);
        
        if (!product) {
          failedReservations.push({
            productId: item.productId,
            error: 'Product not found'
          });
          continue;
        }
        
        const availableQuantity = product.quantity - product.reserved;
        
        if (availableQuantity < item.quantity) {
          failedReservations.push({
            productId: item.productId,
            error: `Insufficient stock. Available: ${availableQuantity}, Requested: ${item.quantity}`
          });
          continue;
        }
        
        // Reserve the items
        product.reserved += item.quantity;
        await product.save({ session });
        
        reservationResults.push({
          productId: item.productId,
          reserved: item.quantity,
          newReserved: product.reserved
        });
      } catch (error) {
        failedReservations.push({
          productId: item.productId,
          error: error.message
        });
      }
    }
    
    if (failedReservations.length > 0) {
      await session.abortTransaction();
      session.endSession();
      
      return res.status(400).json({
        success: false,
        message: 'Some products could not be reserved',
        reserved: reservationResults,
        failed: failedReservations
      });
    }
    
    await session.commitTransaction();
    session.endSession();
    
    res.status(200).json({
      success: true,
      message: 'Products reserved successfully',
      data: reservationResults
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    
    res.status(500).json({ success: false, message: error.message });
  }
};

// Release reserved products (when removed from cart or order completed)
export const releaseProducts = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  
  try {
    const { items } = req.body; // Array of { productId, quantity }
    
    const releaseResults = [];
    const failedReleases = [];
    
    for (const item of items) {
      try {
        const product = await Product.findById(item.productId).session(session);
        
        if (!product) {
          failedReleases.push({
            productId: item.productId,
            error: 'Product not found'
          });
          continue;
        }
        
        // Ensure we don't release more than reserved
        const releaseQuantity = Math.min(item.quantity, product.reserved);
        
        product.reserved -= releaseQuantity;
        await product.save({ session });
        
        releaseResults.push({
          productId: item.productId,
          released: releaseQuantity,
          newReserved: product.reserved
        });
      } catch (error) {
        failedReleases.push({
          productId: item.productId,
          error: error.message
        });
      }
    }
    
    if (failedReleases.length > 0) {
      await session.abortTransaction();
      session.endSession();
      
      return res.status(400).json({
        success: false,
        message: 'Some products could not be released',
        released: releaseResults,
        failed: failedReleases
      });
    }
    
    await session.commitTransaction();
    session.endSession();
    
    res.status(200).json({
      success: true,
      message: 'Products released successfully',
      data: releaseResults
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update product quantities after purchase
export const updateAfterPurchase = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  
  try {
    const { items } = req.body; // Array of { productId, quantity }
    
    const updateResults = [];
    const failedUpdates = [];
    
    for (const item of items) {
      try {
        const product = await Product.findById(item.productId).session(session);
        
        if (!product) {
          failedUpdates.push({
            productId: item.productId,
            error: 'Product not found'
          });
          continue;
        }
        
        // Check if reserved quantity is sufficient
        if (product.reserved < item.quantity) {
          failedUpdates.push({
            productId: item.productId,
            error: `Insufficient reserved quantity. Reserved: ${product.reserved}, Requested: ${item.quantity}`
          });
          continue;
        }
        
        // Update product quantities
        product.quantity -= item.quantity;
        product.reserved -= item.quantity;
        await product.save({ session });
        
        updateResults.push({
          productId: item.productId,
          purchased: item.quantity,
          newQuantity: product.quantity,
          newReserved: product.reserved
        });
      } catch (error) {
        failedUpdates.push({
          productId: item.productId,
          error: error.message
        });
      }
    }
    
    if (failedUpdates.length > 0) {
      await session.abortTransaction();
      session.endSession();
      
      return res.status(400).json({
        success: false,
        message: 'Some products could not be updated',
        updated: updateResults,
        failed: failedUpdates
      });
    }
    
    await session.commitTransaction();
    session.endSession();
    
    res.status(200).json({
      success: true,
      message: 'Product quantities updated successfully',
      data: updateResults
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get product availability
export const getProductAvailability = async (req, res) => {
  try {
    const { productId } = req.params;
    
    const product = await Product.findById(productId);
    
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    
    res.status(200).json({
      success: true,
      data: {
        productId: product._id,
        name: product.name,
        totalQuantity: product.quantity,
        reserved: product.reserved,
        available: product.quantity - product.reserved
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get all products with availability info
export const getProductsWithAvailability = async (req, res) => {
  try {
    const products = await Product.find()
      .populate('category', 'name')
      .populate('addedBy', 'name')
      .sort({ createdAt: -1 });
    
    // Add availability info to each product
    const productsWithAvailability = products.map(product => ({
      ...product.toObject(),
      available: product.quantity - (product.reserved || 0)
    }));
    
    res.status(200).json({ success: true, data: productsWithAvailability });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

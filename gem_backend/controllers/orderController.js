// controllers/orderController.js

import { sendOrderConfirmationEmail, sendOrderNotificationEmail } from '../services/emailService.js';

import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import mongoose from 'mongoose';

const generateOrderNumber = () => {
  const random = Math.floor(1000 + Math.random() * 9000); // 4-digit random
  const timestamp = Date.now(); // milliseconds
  return `ORD-${timestamp}-${random}`;
};
// Create new order
export const createOrder = async (req, res) => {


  const session = await mongoose.startSession();
  session.startTransaction();
  
  try {
    const {
      items,
      delivery,
      payment,
      subtotal,
      tax,
      shippingCost,
      total,
      notes
    } = req.body;

    const customerId = req.userId;

    // Validate stock availability
    for (const item of items) {
      const product = await Product.findById(item.productId).session(session);
      if (!product) {
        await session.abortTransaction();
        session.endSession();
        return res.status(404).json({
          success: false,
          message: `Product ${item.name} not found`
        });
      }

      const availableQuantity = product.quantity - product.reserved;
      if (availableQuantity < item.quantity) {
        await session.abortTransaction();
        session.endSession();
        return res.status(400).json({
          success: false,
          message: `Not enough stock for ${item.name}. Available: ${availableQuantity}, Requested: ${item.quantity}`
        });
      }
    }

    // Update product quantities and clear reservations
    for (const item of items) {
      const product = await Product.findById(item.productId).session(session);
      product.quantity -= item.quantity;
      product.reserved = Math.max(0, product.reserved - item.quantity);
      await product.save({ session });
    }

    // Create order
    const order = new Order({
        orderNumber: generateOrderNumber(),
      customerId,
      items,
      delivery,
      payment: {
        ...payment,
        status: 'pending'
      },
      subtotal,
      tax,
      shippingCost,
      total,
      notes,
      status: 'pending'
    });

    const savedOrder = await order.save({ session });
    await session.commitTransaction();
    session.endSession();

    // Send confirmation email
    try {
      const user = await User.findById(customerId);
      await sendOrderConfirmationEmail(user.email, savedOrder);
      await sendOrderNotificationEmail(savedOrder); // To admin
    } catch (emailError) {
      console.error('Email sending failed:', emailError);
      // Don't fail the order if email fails
    }

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      data: savedOrder
    });

  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get user orders
export const getUserOrders = async (req, res) => {
  try {
    const userId = req.userId;
    const orders = await Order.find({ customerId: userId })
      .sort({ createdAt: -1 })
      .populate('items.productId', 'name image');
    
    res.status(200).json({ success: true, data: orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get single order
export const getOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const order = await Order.findById(id)
      .populate('items.productId', 'name image')
      .populate('customerId', 'name email');
    
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    
    // Check if user owns the order or is admin
    if (order.customerId.toString() !== req.user.id && !req.user.isAdmin) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }
    
    res.status(200).json({ success: true, data: order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update order status (admin only)
export const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    const order = await Order.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    );
    
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    
    res.status(200).json({ success: true, message: 'Order status updated', data: order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update payment status
export const updatePaymentStatus = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  
  try {
    const { id } = req.params;
    const { status, transactionId } = req.body;
    
    const order = await Order.findById(id).session(session);
    if (!order) {
      await session.abortTransaction();
      session.endSession();
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    
    order.payment.status = status;
    if (transactionId) order.payment.transactionId = transactionId;
    
    // If payment completed, update order status
    if (status === 'completed') {
      order.status = 'confirmed';
    }
    
    const updatedOrder = await order.save({ session });
    await session.commitTransaction();
    session.endSession();
    
    res.status(200).json({ success: true, message: 'Payment status updated', data: updatedOrder });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get all orders (admin only)
export const getAllOrders = async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const query = status ? { status } : {};
    
    const orders = await Order.find(query)
      .populate('customerId', 'name email')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    const total = await Order.countDocuments(query);
    
    res.status(200).json({
      success: true,
      data: orders,
      pagination: {
        current: parseInt(page),
        total: Math.ceil(total / limit),
        results: total
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
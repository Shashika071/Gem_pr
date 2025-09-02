// routes/orderRoutes.js

import {
  createOrder,
  getAllOrders,
  getOrder,
  getUserOrders,
  updateOrderStatus,
  updatePaymentStatus
} from '../controllers/orderController.js';

import authMiddleware from '../middleware/authMiddleware.js';
import express from 'express';

const orderRoutes = express.Router();

// All routes require authentication
orderRoutes.use(authMiddleware);

orderRoutes.post('/orders', createOrder);
orderRoutes.get('/orders', getUserOrders);
orderRoutes.get('/orders/:id', getOrder);
orderRoutes.put('/orders/:id/payment', updatePaymentStatus);

// Admin only routes
orderRoutes.get('/admin/orders', authMiddleware, getAllOrders);
orderRoutes.put('/admin/orders/:id/status', authMiddleware, updateOrderStatus);

export default orderRoutes;
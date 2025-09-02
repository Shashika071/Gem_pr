import {
  getCustomerAnalytics,
  getDashboardAnalytics,
  getInventoryAnalytics,
  getProductPerformance,
  getSalesReport
} from '../controllers/analyticsController.js';

import authMiddleware from '../middleware/authMiddleware.js';
import express from 'express';

const AnalyticsRouter = express.Router();

// All analytics routes are protected and admin only
AnalyticsRouter.use(authMiddleware);


AnalyticsRouter.get('/dashboard', getDashboardAnalytics);
AnalyticsRouter.get('/sales-report', getSalesReport);
AnalyticsRouter.get('/product-performance', getProductPerformance);
AnalyticsRouter.get('/customer-analytics', getCustomerAnalytics);
AnalyticsRouter.get('/inventory-analytics', getInventoryAnalytics);

export default AnalyticsRouter;
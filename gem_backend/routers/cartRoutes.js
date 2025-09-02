// routes/cartRoutes.js

import {
  checkAvailability,
  getProductAvailability,
  getProductsWithAvailability,
  releaseProducts,
  reserveProducts,
  updateAfterPurchase
} from '../controllers/cartController.js';

import express from 'express';

const cartRoutes = express.Router();

// These routes don't require authentication
cartRoutes.post('/check-availability', checkAvailability);
cartRoutes.post('/reserve', reserveProducts);
cartRoutes.post('/release', releaseProducts);
cartRoutes.post('/update-after-purchase', updateAfterPurchase);
cartRoutes.get('/availability/:productId', getProductAvailability);
cartRoutes.get('/products-with-availability', getProductsWithAvailability);

export default cartRoutes;
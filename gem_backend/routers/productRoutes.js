import {
  createProduct,
  deleteProduct,
  getProduct,
  getProducts,
  updateProduct
} from '../controllers/productController.js';

import authMiddleware from '../middleware/authMiddleware.js';
import express from 'express';
import uploadMiddleware from '../middleware/uploadMiddleware.js';

const ProductRoutes = express.Router();

// All routes are protected
ProductRoutes.use(authMiddleware);

// GET all products
ProductRoutes.get('/products', getProducts);

// POST create product (with upload middleware)
ProductRoutes.post('/products', uploadMiddleware, createProduct);

// GET single product
ProductRoutes.get('/products/:id', getProduct);

// PUT update product (with upload middleware)
ProductRoutes.put('/products/:id', uploadMiddleware, updateProduct);

// DELETE product
ProductRoutes.delete('/products/:id', deleteProduct);

export default ProductRoutes;
import { getFeaturedProducts, getProduct, getProducts } from '../controllers/productController.js';
import { getProfile, login, register, updateProfile } from '../controllers/authController.js';

import authMiddleware from '../middleware/authMiddleware.js';
import express from 'express';

const AuthRouter = express.Router();

// Public routes
AuthRouter.post('/register', register);
AuthRouter.post('/login', login);
AuthRouter.get('/featured', getFeaturedProducts);
AuthRouter.get('/products', getProducts);
AuthRouter.get('/products/:id', getProduct);
 
// Protected routes
AuthRouter.get('/profile', authMiddleware, getProfile);
AuthRouter.put('/profile', authMiddleware, updateProfile);

export default AuthRouter;
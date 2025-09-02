import {
  createCategory,
  deleteCategory,
  getCategories,
  updateCategory
} from '../controllers/categoryController.js';

import authMiddleware from '../middleware/authMiddleware.js';
import express from 'express';

const CategoryRoutes = express.Router();

// All routes are protected
CategoryRoutes.use(authMiddleware);

// GET all categories
CategoryRoutes.get('/categories', getCategories);

// POST create category
CategoryRoutes.post('/categories', createCategory);

// PUT update category
CategoryRoutes.put('/categories/:id', updateCategory);

// DELETE category
CategoryRoutes.delete('/categories/:id', deleteCategory);

export default CategoryRoutes;
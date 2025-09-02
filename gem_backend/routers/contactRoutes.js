import {
  deleteContact,
  getContact,
  getContacts,
  submitContact,
  updateContactStatus
} from '../controllers/contactController.js';

import authMiddleware from '../middleware/authMiddleware.js';
import express from 'express';

const contactRoutes = express.Router();

// Public route - submit contact form
contactRoutes.post('/contact', submitContact);

// Protected routes - admin only
contactRoutes.use(authMiddleware);
contactRoutes.get('/contacts', getContacts);
contactRoutes.get('/contacts/:id', getContact);
contactRoutes.put('/contacts/:id', updateContactStatus);
contactRoutes.delete('/contacts/:id', deleteContact);

export default contactRoutes;
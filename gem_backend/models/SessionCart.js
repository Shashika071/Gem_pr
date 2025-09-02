// models/SessionCart.js

import mongoose from 'mongoose';

const cartItemSchema = new mongoose.Schema({
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 1
  }
});

const sessionCartSchema = new mongoose.Schema({
  sessionId: {
    type: String,
    required: true,
    unique: true
  },
  items: [cartItemSchema],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update the updatedAt field before saving
sessionCartSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Auto-delete session carts after 7 days
sessionCartSchema.index({ createdAt: 1 }, { expireAfterSeconds: 604800 });

const SessionCart = mongoose.model('SessionCart', sessionCartSchema);
export default SessionCart;
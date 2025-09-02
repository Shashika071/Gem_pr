import Category from '../models/Category.js';
import Product from '../models/Product.js';

// Get all products with optional search
export const getProducts = async (req, res) => {
  try {
    const { search } = req.query;

    let filter = {};

    if (search) {
      const words = search.split(/\s+/);
      filter = {
        $and: words.map(word => ({
          $or: [
            { name: { $regex: word, $options: 'i' } },
            { description: { $regex: word, $options: 'i' } },
          ],
        })),
      };
    }

    const products = await Product.find(filter)
      .populate('category', 'name')
      .populate('addedBy', 'name')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, data: products });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get featured products
export const getFeaturedProducts = async (req, res) => {
  try {
    const products = await Product.find({ isFeatured: true })
      .populate('category', 'name')
      .sort({ createdAt: -1 })
      .limit(10);
    
    res.status(200).json({ success: true, data: products });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get single product
export const getProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findById(id).populate('category', 'name');
    
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    
    res.status(200).json({ success: true, data: product });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Create new product
export const createProduct = async (req, res) => {
  try {
    console.log('Create product - Request file:', req.file);
    console.log('Create product - Request body:', req.body);

    const {
      name,
      quantity,
      expireDate,
      buyingPrice,
      sellingPrice,
      categoryId,
      categoryName,
      isFeatured,
      description,
      userId
    } = req.body;

    let category;
    if (categoryId) {
      category = await Category.findById(categoryId);
      if (!category) {
        return res.status(404).json({ success: false, message: 'Category not found' });
      }
    } else if (categoryName) {
      let existingCategory = await Category.findOne({ name: categoryName });
      if (!existingCategory) {
        existingCategory = new Category({ 
          name: categoryName, 
          description: `Category for ${name}` 
        });
        await existingCategory.save();
      }
      category = existingCategory;
    } else {
      return res.status(400).json({ 
        success: false, 
        message: 'Either categoryId or categoryName is required' 
      });
    }

    // Use req.file.url that was set in the upload middleware
    const product = new Product({
      name,
      quantity: parseInt(quantity),
      expireDate: new Date(expireDate),
      buyingPrice: parseFloat(buyingPrice),
      sellingPrice: parseFloat(sellingPrice),
      category: category._id,
      image: req.file ? req.file.url : '', // This is the key change
      description: description || '',
      addedBy: userId,
      isFeatured: isFeatured === 'true' || isFeatured === true
    });

    const savedProduct = await product.save();
    await savedProduct.populate('category', 'name');
    await savedProduct.populate('addedBy', 'name');

    console.log('Product created successfully:', savedProduct);
    
    res.status(201).json({ 
      success: true, 
      message: 'Product created successfully',
      data: savedProduct 
    });
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update product
export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name,
      quantity,
      expireDate,
      buyingPrice,
      sellingPrice,
      categoryId,
      categoryName,
      isFeatured,
      description
    } = req.body;

    let category;
    if (categoryId) {
      category = await Category.findById(categoryId);
      if (!category) {
        return res.status(404).json({ success: false, message: 'Category not found' });
      }
    } else if (categoryName) {
      let existingCategory = await Category.findOne({ name: categoryName });
      if (!existingCategory) {
        existingCategory = new Category({ 
          name: categoryName, 
          description: `Category for ${name}` 
        });
        await existingCategory.save();
      }
      category = existingCategory;
    }

    let updateData = {
      name,
      quantity: parseInt(quantity),
      expireDate: new Date(expireDate),
      buyingPrice: parseFloat(buyingPrice),
      sellingPrice: parseFloat(sellingPrice),
      isFeatured: isFeatured === 'true' || isFeatured === true,
      description: description || ''
    };

    if (category) {
      updateData.category = category._id;
    }

    // Use req.file.url for the image path
    if (req.file) {
      updateData.image = req.file.url;
    }

    const updatedProduct = await Product.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    ).populate('category', 'name').populate('addedBy', 'name');

    if (!updatedProduct) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    res.status(200).json({ 
      success: true, 
      message: 'Product updated successfully',
      data: updatedProduct 
    });
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Delete product
export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    
    const deletedProduct = await Product.findByIdAndDelete(id);
    
    if (!deletedProduct) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    
    res.status(200).json({ success: true, message: 'Product deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
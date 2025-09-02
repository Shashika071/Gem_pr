import Category from '../models/Category.js';
import Contact from '../models/Contact.js';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';

// Get dashboard analytics
export const getDashboardAnalytics = async (req, res) => {
  try {
    // Get date ranges for analytics
    const today = new Date();
    const startOfToday = new Date(today.setHours(0, 0, 0, 0));
    const startOfWeek = new Date(today.setDate(today.getDate() - today.getDay()));
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const startOfYear = new Date(today.getFullYear(), 0, 1);

    // Get counts
    const totalUsers = await User.countDocuments();
    const totalProducts = await Product.countDocuments();
    const totalOrders = await Order.countDocuments();
    const totalCategories = await Category.countDocuments();

    // Get today's stats
    const todayOrders = await Order.countDocuments({
      createdAt: { $gte: startOfToday }
    });
    
    const todayUsers = await User.countDocuments({
      createdAt: { $gte: startOfToday }
    });

    // Get revenue analytics
    const revenueData = await Order.aggregate([
      {
        $match: {
          'payment.status': 'completed',
          createdAt: { $gte: startOfMonth }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            day: { $dayOfMonth: '$createdAt' }
          },
          totalRevenue: { $sum: '$total' },
          orderCount: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
    ]);

    // Get sales by category
    const categorySales = await Order.aggregate([
      {
        $match: {
          'payment.status': 'completed',
          createdAt: { $gte: startOfMonth }
        }
      },
      { $unwind: '$items' },
      {
        $lookup: {
          from: 'products',
          localField: 'items.productId',
          foreignField: '_id',
          as: 'product'
        }
      },
      { $unwind: '$product' },
      {
        $lookup: {
          from: 'categories',
          localField: 'product.category',
          foreignField: '_id',
          as: 'category'
        }
      },
      { $unwind: '$category' },
      {
        $group: {
          _id: '$category._id',
          categoryName: { $first: '$category.name' },
          totalSales: { $sum: '$items.quantity' },
          totalRevenue: { $sum: { $multiply: ['$items.quantity', '$items.price'] } }
        }
      },
      { $sort: { totalRevenue: -1 } }
    ]);

    // Get order status distribution
    const orderStatus = await Order.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    // Get recent activities
    const recentOrders = await Order.find()
      .populate('customerId', 'name email')
      .sort({ createdAt: -1 })
      .limit(5);

    const recentMessages = await Contact.find()
      .sort({ createdAt: -1 })
      .limit(5);

    // Get low stock products
    const lowStockProducts = await Product.find({
      $expr: { $lte: ['$quantity', 10] } // Quantity <= 10
    })
    .populate('category', 'name')
    .sort({ quantity: 1 })
    .limit(10);

    // Get user growth data
    const userGrowth = await User.aggregate([
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 12 }
    ]);

    res.status(200).json({
      success: true,
      data: {
        overview: {
          totalUsers,
          totalProducts,
          totalOrders,
          totalCategories,
          todayOrders,
          todayUsers
        },
        revenueData,
        categorySales,
        orderStatus,
        recentActivities: {
          orders: recentOrders,
          messages: recentMessages
        },
        lowStockProducts,
        userGrowth
      }
    });
  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get sales report with filters
export const getSalesReport = async (req, res) => {
  try {
    const { startDate, endDate, category, groupBy = 'day' } = req.query;
    
    let matchStage = { 'payment.status': 'completed' };
    
    // Date filter
    if (startDate && endDate) {
      matchStage.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    } else {
      // Default to last 30 days if no date range provided
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      matchStage.createdAt = { $gte: thirtyDaysAgo };
    }
    
    // Category filter
    if (category && category !== 'all') {
      const productsInCategory = await Product.find({ category }).select('_id');
      const productIds = productsInCategory.map(p => p._id);
      
      matchStage['items.productId'] = { $in: productIds };
    }

    let groupStage;
    switch (groupBy) {
      case 'day':
        groupStage = {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            day: { $dayOfMonth: '$createdAt' }
          }
        };
        break;
      case 'week':
        groupStage = {
          _id: {
            year: { $year: '$createdAt' },
            week: { $week: '$createdAt' }
          }
        };
        break;
      case 'month':
        groupStage = {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          }
        };
        break;
      default:
        groupStage = {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            day: { $dayOfMonth: '$createdAt' }
          }
        };
    }

    const salesReport = await Order.aggregate([
      { $match: matchStage },
      { $unwind: '$items' },
      {
        $group: {
          ...groupStage,
          totalSales: { $sum: '$items.quantity' },
          totalRevenue: { $sum: { $multiply: ['$items.quantity', '$items.price'] } },
          orderCount: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
    ]);

    res.status(200).json({ success: true, data: salesReport });
  } catch (error) {
    console.error('Sales report error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get product performance analytics
export const getProductPerformance = async (req, res) => {
  try {
    const { limit = 10, timeRange = 'month' } = req.query;
    
    let dateFilter = {};
    switch (timeRange) {
      case 'week':
        dateFilter = { createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } };
        break;
      case 'month':
        dateFilter = { createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } };
        break;
      case 'year':
        dateFilter = { createdAt: { $gte: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000) } };
        break;
    }

    const productPerformance = await Order.aggregate([
      { $match: { 'payment.status': 'completed', ...dateFilter } },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.productId',
          productName: { $first: '$items.name' },
          totalSold: { $sum: '$items.quantity' },
          totalRevenue: { $sum: { $multiply: ['$items.quantity', '$items.price'] } },
          orderCount: { $sum: 1 }
        }
      },
      { $sort: { totalRevenue: -1 } },
      { $limit: parseInt(limit) }
    ]);

    // Get product details for the top performers
    const productIds = productPerformance.map(p => p._id);
    const products = await Product.find({ _id: { $in: productIds } })
      .populate('category', 'name')
      .select('name category image quantity');

    // Combine performance data with product details
    const enhancedPerformance = productPerformance.map(performance => {
      const product = products.find(p => p._id.toString() === performance._id.toString());
      return {
        ...performance,
        product: product || null
      };
    });

    res.status(200).json({ success: true, data: enhancedPerformance });
  } catch (error) {
    console.error('Product performance error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get customer analytics
export const getCustomerAnalytics = async (req, res) => {
  try {
    // Get customer count by registration date
    const customerGrowth = await User.aggregate([
      { $match: { role: 'user' } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    // Get top customers by spending
    const topCustomers = await Order.aggregate([
      { $match: { 'payment.status': 'completed' } },
      {
        $group: {
          _id: '$customerId',
          totalSpent: { $sum: '$total' },
          orderCount: { $sum: 1 }
        }
      },
      { $sort: { totalSpent: -1 } },
      { $limit: 10 }
    ]);

    // Populate customer details
    const customerIds = topCustomers.map(c => c._id);
    const customers = await User.find({ _id: { $in: customerIds } })
      .select('name email createdAt');

    const enhancedCustomers = topCustomers.map(customer => {
      const customerDetails = customers.find(c => c._id.toString() === customer._id.toString());
      return {
        ...customer,
        customer: customerDetails || null
      };
    });

    // Get customer activity
    const customerActivity = await Order.aggregate([
      { $match: { 'payment.status': 'completed' } },
      {
        $group: {
          _id: '$customerId',
          lastOrderDate: { $max: '$createdAt' },
          firstOrderDate: { $min: '$createdAt' }
        }
      },
      { $sort: { lastOrderDate: -1 } },
      { $limit: 20 }
    ]);

    res.status(200).json({
      success: true,
      data: {
        customerGrowth,
        topCustomers: enhancedCustomers,
        customerActivity
      }
    });
  } catch (error) {
    console.error('Customer analytics error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get inventory analytics
export const getInventoryAnalytics = async (req, res) => {
  try {
    // Get low stock alert
    const lowStock = await Product.find({
      $expr: { $lte: ['$quantity', 10] }
    })
    .populate('category', 'name')
    .sort({ quantity: 1 });

    // Get stock value by category
    const stockValue = await Product.aggregate([
      {
        $group: {
          _id: '$category',
          totalValue: { $sum: { $multiply: ['$quantity', '$sellingPrice'] } },
          totalQuantity: { $sum: '$quantity' },
          productCount: { $sum: 1 }
        }
      },
      { $sort: { totalValue: -1 } }
    ]);

    // Populate category names
    const categoryIds = stockValue.map(s => s._id);
    const categories = await Category.find({ _id: { $in: categoryIds } })
      .select('name');

    const enhancedStockValue = stockValue.map(stock => {
      const category = categories.find(c => c._id.toString() === stock._id.toString());
      return {
        ...stock,
        categoryName: category ? category.name : 'Uncategorized'
      };
    });

    // Get expired or expiring soon products
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
    
    const expiringProducts = await Product.find({
      expireDate: { $lte: thirtyDaysFromNow, $gte: new Date() }
    })
    .populate('category', 'name')
    .sort({ expireDate: 1 });

    const expiredProducts = await Product.find({
      expireDate: { $lt: new Date() }
    })
    .populate('category', 'name')
    .sort({ expireDate: 1 });

    res.status(200).json({
      success: true,
      data: {
        lowStock,
        stockValue: enhancedStockValue,
        expiringProducts,
        expiredProducts
      }
    });
  } catch (error) {
    console.error('Inventory analytics error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};
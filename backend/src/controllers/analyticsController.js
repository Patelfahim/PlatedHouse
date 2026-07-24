const asyncHandler = require('express-async-handler');
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const Category = require('../models/Category');

// @desc    Comprehensive analytics for admin dashboard
// @route   GET /api/admin/analytics
// @access  Private/Admin
const getAnalytics = asyncHandler(async (req, res) => {
  const { range = '30' } = req.query; // days
  const days = Math.min(parseInt(range, 10) || 30, 365);
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  const prevSince = new Date(Date.now() - days * 2 * 24 * 60 * 60 * 1000);

  const [
    revenueAgg,
    prevRevenueAgg,
    ordersByStatus,
    paymentMethodAgg,
    topCategories,
    dailyRevenue,
    customerRetention,
    geoBreakdown,
    conversionFunnel,
    lowStockProducts,
  ] = await Promise.all([
    // Current period revenue
    Order.aggregate([
      { $match: { createdAt: { $gte: since }, status: { $nin: ['Cancelled', 'Returned'] } } },
      { $group: { _id: null, total: { $sum: '$totalPrice' }, count: { $sum: 1 }, avgOrder: { $avg: '$totalPrice' } } },
    ]),
    // Previous period revenue (for comparison)
    Order.aggregate([
      { $match: { createdAt: { $gte: prevSince, $lt: since }, status: { $nin: ['Cancelled', 'Returned'] } } },
      { $group: { _id: null, total: { $sum: '$totalPrice' }, count: { $sum: 1 } } },
    ]),
    // Orders grouped by status
    Order.aggregate([
      { $match: { createdAt: { $gte: since } } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    // Revenue by payment method
    Order.aggregate([
      { $match: { createdAt: { $gte: since }, status: { $nin: ['Cancelled', 'Returned'] } } },
      { $group: { _id: '$paymentMethod', revenue: { $sum: '$totalPrice' }, count: { $sum: 1 } } },
    ]),
    // Top categories by revenue (joins through items → products → category)
    Order.aggregate([
      { $match: { createdAt: { $gte: since }, status: { $nin: ['Cancelled', 'Returned'] } } },
      { $unwind: '$items' },
      { $lookup: { from: 'products', localField: 'items.product', foreignField: '_id', as: 'prod' } },
      { $unwind: '$prod' },
      { $lookup: { from: 'categories', localField: 'prod.category', foreignField: '_id', as: 'cat' } },
      { $unwind: '$cat' },
      { $group: { _id: '$cat.name', revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } }, unitsSold: { $sum: '$items.quantity' } } },
      { $sort: { revenue: -1 } },
      { $limit: 5 },
    ]),
    // Daily revenue for sparkline chart
    Order.aggregate([
      { $match: { createdAt: { $gte: since }, status: { $nin: ['Cancelled', 'Returned'] } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, revenue: { $sum: '$totalPrice' }, orders: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
    // New vs returning customers
    Order.aggregate([
      { $match: { createdAt: { $gte: since }, status: { $nin: ['Cancelled', 'Returned'] } } },
      { $group: { _id: '$user', orderCount: { $sum: 1 } } },
      { $group: { _id: { $cond: [{ $gt: ['$orderCount', 1] }, 'returning', 'new'] }, customers: { $sum: 1 } } },
    ]),
    // Geographic breakdown (city/state from shipping addresses)
    Order.aggregate([
      { $match: { createdAt: { $gte: since }, status: { $nin: ['Cancelled', 'Returned'] } } },
      { $group: { _id: { city: '$shippingAddress.city', state: '$shippingAddress.state' }, orders: { $sum: 1 }, revenue: { $sum: '$totalPrice' } } },
      { $sort: { orders: -1 } },
      { $limit: 10 },
    ]),
    // Conversion funnel approximation
    Promise.all([
      User.countDocuments({ createdAt: { $gte: since } }),
      Order.countDocuments({ createdAt: { $gte: since } }),
      Order.countDocuments({ createdAt: { $gte: since }, status: { $nin: ['Cancelled', 'Returned'] }, isPaid: true }),
    ]),
    // Low stock products
    Product.find({ stock: { $lte: 10, $gt: 0 }, isActive: true }).sort('stock').limit(10).select('name stock images'),
  ]);

  const current = revenueAgg[0] || { total: 0, count: 0, avgOrder: 0 };
  const previous = prevRevenueAgg[0] || { total: 0, count: 0 };
  const revenueGrowth = previous.total > 0 ? +((( current.total - previous.total) / previous.total) * 100).toFixed(1) : 0;
  const orderGrowth = previous.count > 0 ? +(((current.count - previous.count) / previous.count) * 100).toFixed(1) : 0;

  const [newVisitors, totalOrders, paidOrders] = conversionFunnel;
  const funnel = {
    newUsers: newVisitors,
    ordersPlaced: totalOrders,
    ordersPaid: paidOrders,
    checkoutRate: totalOrders > 0 ? +((paidOrders / totalOrders) * 100).toFixed(1) : 0,
  };

  res.status(200).json({
    success: true,
    period: { days, since },
    revenue: {
      total: current.total,
      count: current.count,
      avgOrder: +current.avgOrder?.toFixed(2) || 0,
      growth: revenueGrowth,
      orderGrowth,
    },
    ordersByStatus,
    paymentMethods: paymentMethodAgg,
    topCategories,
    dailyRevenue,
    customerRetention: customerRetention,
    geoBreakdown: geoBreakdown.map((g) => ({
      city: g._id.city,
      state: g._id.state,
      orders: g.orders,
      revenue: g.revenue,
    })),
    funnel,
    lowStockProducts,
  });
});

module.exports = { getAnalytics };

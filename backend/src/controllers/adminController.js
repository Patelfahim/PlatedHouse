const asyncHandler = require('express-async-handler');
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');

// @desc    Get admin dashboard summary stats
// @route   GET /api/admin/dashboard
// @access  Private/Admin
const getDashboardStats = asyncHandler(async (req, res) => {
  const notCancelled = { status: { $ne: 'Cancelled' } };

  const [salesAgg, orderCount, customerCount, productCount, lowStockCount] = await Promise.all([
    Order.aggregate([
      { $match: notCancelled },
      { $group: { _id: null, total: { $sum: '$totalPrice' }, count: { $sum: 1 } } },
    ]),
    Order.countDocuments({}),
    User.countDocuments({ role: 'user' }),
    Product.countDocuments({}),
    Product.countDocuments({ stock: { $lte: 5, $gt: 0 } }),
  ]);

  const totalSales = salesAgg[0]?.total || 0;
  const paidOrderCount = salesAgg[0]?.count || 0;
  const avgOrderValue = paidOrderCount > 0 ? totalSales / paidOrderCount : 0;

  // Last 30 days new orders for "growth" indicator
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const sixtyDaysAgo = new Date(Date.now() - 60 * 24 * 60 * 60 * 1000);
  const [recentOrders, priorOrders] = await Promise.all([
    Order.countDocuments({ createdAt: { $gte: thirtyDaysAgo } }),
    Order.countDocuments({ createdAt: { $gte: sixtyDaysAgo, $lt: thirtyDaysAgo } }),
  ]);
  const orderGrowth = priorOrders > 0 ? ((recentOrders - priorOrders) / priorOrders) * 100 : 0;

  // Monthly revenue for the last 7 months (matches the bar-chart design)
  const sevenMonthsAgo = new Date();
  sevenMonthsAgo.setMonth(sevenMonthsAgo.getMonth() - 6);
  sevenMonthsAgo.setDate(1);

  const monthlyRevenueRaw = await Order.aggregate([
    { $match: { ...notCancelled, createdAt: { $gte: sevenMonthsAgo } } },
    {
      $group: {
        _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
        total: { $sum: '$totalPrice' },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
  ]);

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthlyRevenue = [];
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    const match = monthlyRevenueRaw.find(
      (m) => m._id.year === d.getFullYear() && m._id.month === d.getMonth() + 1
    );
    monthlyRevenue.push({ month: monthNames[d.getMonth()], total: match ? match.total : 0 });
  }

  const topProducts = await Product.find().sort('-sold').limit(5).select('name sold price images');
  const recentOrdersList = await Order.find().sort('-createdAt').limit(5).populate('user', 'name email');

  res.status(200).json({
    success: true,
    stats: {
      totalSales,
      orderCount,
      customerCount,
      productCount,
      lowStockCount,
      avgOrderValue,
      orderGrowth: Math.round(orderGrowth * 10) / 10,
      newOrders30d: recentOrders,
    },
    monthlyRevenue,
    topProducts,
    recentOrders: recentOrdersList,
  });
});

module.exports = { getDashboardStats };

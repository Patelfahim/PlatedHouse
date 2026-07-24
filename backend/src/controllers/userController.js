const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const Order = require('../models/Order');
const AppError = require('../utils/AppError');

// @desc    Update logged-in user's profile
// @route   PUT /api/users/profile
// @access  Private
const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, avatar, newsletterOptIn } = req.body;
  const user = await User.findById(req.user._id);

  if (name !== undefined) user.name = name;
  if (phone !== undefined) user.phone = phone;
  if (avatar !== undefined) user.avatar = avatar;
  if (newsletterOptIn !== undefined) user.newsletterOptIn = newsletterOptIn;

  await user.save();
  res.status(200).json({ success: true, user });
});

// @desc    Add a new address
// @route   POST /api/users/addresses
// @access  Private
const addAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  if (req.body.isDefault) {
    user.addresses.forEach((addr) => {
      addr.isDefault = false;
    });
  }
  if (user.addresses.length === 0) req.body.isDefault = true;

  user.addresses.push(req.body);
  await user.save();
  res.status(201).json({ success: true, addresses: user.addresses });
});

// @desc    Update an address
// @route   PUT /api/users/addresses/:addressId
// @access  Private
const updateAddress = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user._id);
  const address = user.addresses.id(req.params.addressId);

  if (!address) return next(new AppError('Address not found.', 404));

  if (req.body.isDefault) {
    user.addresses.forEach((addr) => {
      addr.isDefault = false;
    });
  }

  Object.assign(address, req.body);
  await user.save();
  res.status(200).json({ success: true, addresses: user.addresses });
});

// @desc    Delete an address
// @route   DELETE /api/users/addresses/:addressId
// @access  Private
const deleteAddress = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user._id);
  const address = user.addresses.id(req.params.addressId);
  if (!address) return next(new AppError('Address not found.', 404));

  user.addresses.pull(req.params.addressId);
  await user.save();
  res.status(200).json({ success: true, addresses: user.addresses });
});

// ---------------- ADMIN ----------------

// @desc    Get all customers (admin)
// @route   GET /api/users
// @access  Private/Admin
const getUsers = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(parseInt(req.query.limit, 10) || 20, 100);
  const filter = { role: 'user' };

  if (req.query.keyword) {
    const regex = new RegExp(req.query.keyword, 'i');
    filter.$or = [{ name: regex }, { email: regex }];
  }

  const total = await User.countDocuments(filter);
  const users = await User.find(filter)
    .sort('-createdAt')
    .skip((page - 1) * limit)
    .limit(limit);

  // Attach quick order stats per customer
  const usersWithStats = await Promise.all(
    users.map(async (u) => {
      const orderCount = await Order.countDocuments({ user: u._id });
      const totalSpentAgg = await Order.aggregate([
        { $match: { user: u._id, status: { $ne: 'Cancelled' } } },
        { $group: { _id: null, total: { $sum: '$totalPrice' } } },
      ]);
      return {
        ...u.toObject(),
        orderCount,
        totalSpent: totalSpentAgg[0]?.total || 0,
      };
    })
  );

  res.status(200).json({
    success: true,
    count: total,
    page,
    pages: Math.ceil(total / limit),
    users: usersWithStats,
  });
});

// @desc    Get single user (admin)
// @route   GET /api/users/:id
// @access  Private/Admin
const getUserById = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.params.id);
  if (!user) return next(new AppError('User not found.', 404));
  const orders = await Order.find({ user: user._id }).sort('-createdAt');
  res.status(200).json({ success: true, user, orders });
});

// @desc    Update a user's role/active status (admin)
// @route   PUT /api/users/:id
// @access  Private/Admin
const updateUser = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.params.id);
  if (!user) return next(new AppError('User not found.', 404));

  if (req.body.role !== undefined) user.role = req.body.role;
  if (req.body.isActive !== undefined) user.isActive = req.body.isActive;
  if (req.body.name !== undefined) user.name = req.body.name;

  await user.save();
  res.status(200).json({ success: true, user });
});

// @desc    Delete a user (admin)
// @route   DELETE /api/users/:id
// @access  Private/Admin
const deleteUser = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.params.id);
  if (!user) return next(new AppError('User not found.', 404));
  await user.deleteOne();
  res.status(200).json({ success: true, message: 'User deleted successfully.' });
});

module.exports = {
  updateProfile,
  addAddress,
  updateAddress,
  deleteAddress,
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
};

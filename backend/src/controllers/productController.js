const asyncHandler = require("express-async-handler");
const Product = require("../models/Product");
const Review = require("../models/Review");
const AppError = require("../utils/AppError");
const APIFeatures = require("../utils/apiFeatures");

// @desc    Get all products with filtering, search, sorting & pagination
// @route   GET /api/products
// @access  Public
const getProducts = asyncHandler(async (req, res) => {
  const baseFilter = { isActive: true };

  const features = new APIFeatures(Product.find(baseFilter), req.query)
    .search(["name", "description", "tags"])
    .filter()
    .sort()
    .limitFields();

  // count BEFORE pagination
  const countFeatures = new APIFeatures(Product.find(baseFilter), req.query)
    .search(["name", "description", "tags"])
    .filter();
  const total = await countFeatures.query.countDocuments();

  features.paginate();
  const products = await features.query.populate("category", "name slug");

  res.status(200).json({
    success: true,
    count: total,
    page: features.pagination.page,
    pages: Math.ceil(total / features.pagination.limit) || 1,
    products,
  });
});

// @desc    Get featured products (for homepage)
// @route   GET /api/products/featured
// @access  Public
const getFeaturedProducts = asyncHandler(async (req, res) => {
  const limit = parseInt(req.query.limit, 10) || 8;
  const products = await Product.find({ isActive: true, isFeatured: true })
    .sort("-createdAt")
    .limit(limit)
    .populate("category", "name slug");
  res.status(200).json({ success: true, products });
});

// @desc    Get a single product by slug or id
// @route   GET /api/products/:identifier
// @access  Public
const getProduct = asyncHandler(async (req, res, next) => {
  const { identifier } = req.params;
  const query = identifier.match(/^[0-9a-fA-F]{24}$/)
    ? { _id: identifier }
    : { slug: identifier };

  const product = await Product.findOne({ ...query, isActive: true }).populate(
    "category",
    "name slug",
  );
  if (!product) return next(new AppError("Product not found.", 404));

  const relatedProducts = await Product.find({
    category: product.category?._id,
    _id: { $ne: product._id },
    isActive: true,
  }).limit(4);

  res.status(200).json({ success: true, product, relatedProducts });
});

// @desc    Create a new product (admin)
// @route   POST /api/products
// @access  Private/Admin
const createProduct = asyncHandler(async (req, res) => {
  const product = await Product.create(req.body);
  res.status(201).json({ success: true, product });
});

// @desc    Update a product (admin)
// @route   PUT /api/products/:id
// @access  Private/Admin
const updateProduct = asyncHandler(async (req, res, next) => {
  const product = await Product.findById(req.params.id);
  if (!product) return next(new AppError("Product not found.", 404));

  Object.assign(product, req.body);
  await product.save();
  res.status(200).json({ success: true, product });
});

// @desc    Delete a product (admin)
// @route   DELETE /api/products/:id
// @access  Private/Admin
const deleteProduct = asyncHandler(async (req, res, next) => {
  const product = await Product.findById(req.params.id);
  if (!product) return next(new AppError("Product not found.", 404));

  await product.deleteOne();
  await Review.deleteMany({ product: product._id });
  res
    .status(200)
    .json({ success: true, message: "Product deleted successfully." });
});

// @desc    Get all products for admin (includes inactive, no pagination cap)
// @route   GET /api/products/admin/all
// @access  Private/Admin
const getAdminProducts = asyncHandler(async (req, res) => {
  const features = new APIFeatures(Product.find(), req.query)
    .search(["name", "description"])
    .filter()
    .sort();

  const total = await Product.countDocuments();
  features.paginate();
  const products = await features.query.populate("category", "name slug");

  res.status(200).json({
    success: true,
    count: total,
    page: features.pagination.page,
    pages: Math.ceil(total / features.pagination.limit) || 1,
    products,
  });
});

// @desc    Autocomplete search - fast type-ahead results (Feature 10)
// @route   GET /api/products/autocomplete?q=
// @access  Public
const autocompleteSearch = asyncHandler(async (req, res) => {
  const { q } = req.query;
  if (!q || q.trim().length < 2) {
    return res.status(200).json({ success: true, results: [] });
  }

  const regex = new RegExp(q.trim(), "i");
  const [products, categories] = await Promise.all([
    Product.find({ isActive: true, name: regex })
      .limit(6)
      .select("name slug images price category")
      .populate("category", "name slug"),
    require("../models/Category")
      .find({ isActive: true, name: regex })
      .limit(3)
      .select("name slug"),
  ]);

  const results = [
    ...products.map((p) => ({
      type: "product",
      id: p._id,
      label: p.name,
      sub: p.category?.name,
      image: p.images?.[0],
      price: p.price,
      to: `/product/${p.slug}`,
    })),
    ...categories.map((c) => ({
      type: "category",
      id: c._id,
      label: c.name,
      sub: "Collection",
      to: `/collections/${c.slug}`,
    })),
  ];

  res.status(200).json({ success: true, results });
});

// @desc    Get active flash sale products
// @route   GET /api/products/flash-sales
// @access  Public
const getFlashSales = asyncHandler(async (req, res) => {
  const now = new Date();
  const products = await Product.find({
    isActive: true,
    "flashSale.isActive": true,
    "flashSale.endsAt": { $gt: now },
  })
    .sort("flashSale.endsAt")
    .limit(Number(req.query.limit) || 8)
    .populate("category", "name slug");

  res.status(200).json({ success: true, products });
});

// @desc    Admin sets/removes flash sale on a product
// @route   PUT /api/products/:id/flash-sale
// @access  Private/Admin
const setFlashSale = asyncHandler(async (req, res, next) => {
  const { isActive, salePrice, endsAt } = req.body;
  const product = await Product.findById(req.params.id);
  if (!product) return next(new AppError("Product not found.", 404));

  product.flashSale = {
    isActive: !!isActive,
    salePrice: salePrice || 0,
    endsAt: endsAt || null,
  };
  await product.save();

  res.status(200).json({ success: true, product });
});

module.exports = {
  getProducts,
  getFeaturedProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  getAdminProducts,
  autocompleteSearch,
  getFlashSales,
  setFlashSale,
};

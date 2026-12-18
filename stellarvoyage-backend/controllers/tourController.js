// controllers/tourController.js
// ================================================
// Tour Controller
// Handles: List tours (with filters), Get single tour,
//          Add review, Get featured tours
// ================================================

const Tour = require("../models/Tour");
const asyncHandler = require("../utils/asyncHandler");

// ── @route   GET /api/tours ───────────────────
// ── @access  Public ───────────────────────────
// Supports query params:
//   ?category=Heritage
//   ?minPrice=10000&maxPrice=50000
//   ?duration=4-7
//   ?rating=4
//   ?search=manali
//   ?sort=price_asc | price_desc | rating | newest
//   ?page=1&limit=9
exports.getTours = asyncHandler(async (req, res) => {
  const {
    category,
    minPrice,
    maxPrice,
    duration,
    rating,
    search,
    sort,
    page = 1,
    limit = 9,
    featured,
  } = req.query;

  // Build filter object dynamically
  const filter = { isActive: true };

  // Category filter (e.g. "Heritage", "Adventure")
  if (category) {
    filter.category = category;
  }

  // Price range filter
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }

  // Duration filter maps to day ranges
  if (duration) {
    const durationMap = {
      "1-3": { $gte: 1, $lte: 3 },
      "4-7": { $gte: 4, $lte: 7 },
      "8-14": { $gte: 8, $lte: 14 },
      "14+": { $gte: 14 },
    };
    if (durationMap[duration]) {
      filter["duration.days"] = durationMap[duration];
    }
  }

  // Minimum rating filter
  if (rating) {
    filter.rating = { $gte: Number(rating) };
  }

  // Text search (uses the text index on title + destination)
  if (search) {
    filter.$text = { $search: search };
  }

  // Featured flag — only return tours with a badge
  if (featured === "true") {
    filter.badge = { $ne: "" };
  }

  // Build sort object
  let sortObj = {};
  switch (sort) {
    case "price_asc":   sortObj = { price: 1 };          break;
    case "price_desc":  sortObj = { price: -1 };         break;
    case "rating":      sortObj = { rating: -1 };        break;
    case "newest":      sortObj = { createdAt: -1 };     break;
    default:            sortObj = { bookingCount: -1 };  break; // Most popular
  }

  // Pagination
  const pageNum = Math.max(1, Number(page));
  const limitNum = Math.min(20, Math.max(1, Number(limit))); // Cap at 20
  const skip = (pageNum - 1) * limitNum;

  // Execute query
  const [tours, total] = await Promise.all([
    Tour.find(filter)
      .sort(sortObj)
      .skip(skip)
      .limit(limitNum)
      .select("-reviews"), // Don't send reviews in list view (saves bandwidth)
    Tour.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    count: tours.length,
    total,
    totalPages: Math.ceil(total / limitNum),
    currentPage: pageNum,
    data: tours,
  });
});

// ── @route   GET /api/tours/featured ──────────
// ── @access  Public ───────────────────────────
// Returns 3 featured tours for the home page section
exports.getFeaturedTours = asyncHandler(async (req, res) => {
  const tours = await Tour.find({ isActive: true, badge: { $ne: "" } })
    .sort({ rating: -1 })
    .limit(3)
    .select("-reviews");

  res.status(200).json({
    success: true,
    count: tours.length,
    data: tours,
  });
});

// ── @route   GET /api/tours/:id ───────────────
// ── @access  Public ───────────────────────────
exports.getTourById = asyncHandler(async (req, res) => {
  const tour = await Tour.findById(req.params.id);

  if (!tour) {
    return res.status(404).json({
      success: false,
      message: "Tour not found",
    });
  }

  res.status(200).json({
    success: true,
    data: tour,
  });
});

// ── @route   POST /api/tours/:id/reviews ──────
// ── @access  Private (JWT required) ──────────
exports.addReview = asyncHandler(async (req, res) => {
  const { rating, comment } = req.body;

  if (!rating || rating < 1 || rating > 5) {
    return res.status(400).json({
      success: false,
      message: "Please provide a rating between 1 and 5",
    });
  }

  const tour = await Tour.findById(req.params.id);
  if (!tour) {
    return res.status(404).json({
      success: false,
      message: "Tour not found",
    });
  }

  // Prevent duplicate reviews from the same user
  const alreadyReviewed = tour.reviews.find(
    (r) => r.userId.toString() === req.user._id.toString()
  );
  if (alreadyReviewed) {
    return res.status(400).json({
      success: false,
      message: "You have already reviewed this tour",
    });
  }

  // Add the new review
  tour.reviews.push({
    userId: req.user._id,
    username: req.user.username,
    rating: Number(rating),
    comment: comment || "",
  });

  // Recalculate average rating
  tour.calculateAverageRating();
  await tour.save();

  res.status(201).json({
    success: true,
    message: "Review added successfully",
    data: {
      rating: tour.rating,
      reviewCount: tour.reviewCount,
    },
  });
});

// ── @route   GET /api/tours/categories ────────
// ── @access  Public ───────────────────────────
// Returns all distinct categories for the filter sidebar
exports.getCategories = asyncHandler(async (req, res) => {
  const categories = await Tour.distinct("category", { isActive: true });

  res.status(200).json({
    success: true,
    data: categories,
  });
});

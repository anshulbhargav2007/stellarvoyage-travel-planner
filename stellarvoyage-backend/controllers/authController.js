// controllers/authController.js
// ================================================
// Auth Controller
// Handles: Register, Login, Get Current User
// ================================================

const User = require("../models/User");
const generateToken = require("../utils/generateToken");
const asyncHandler = require("../utils/asyncHandler");

// ── Helper: Send token response ───────────────
// Builds the standard auth response object
const sendTokenResponse = (user, statusCode, res) => {
  const token = generateToken(user._id);

  res.status(statusCode).json({
    success: true,
    token,
    user: {
      _id: user._id,
      username: user.username,
      email: user.email,
      avatar: user.avatar,
      tier: user.tier,
      location: user.location,
      stats: user.stats,
      preferences: user.preferences,
      createdAt: user.createdAt,
    },
  });
};

// ── @route   POST /api/auth/register ──────────
// ── @access  Public ───────────────────────────
exports.register = asyncHandler(async (req, res) => {
  const { username, email, password } = req.body;

  // Check if email already exists
  const existingEmail = await User.findOne({ email });
  if (existingEmail) {
    return res.status(400).json({
      success: false,
      message: "An account with this email already exists",
    });
  }

  // Check if username already exists
  const existingUsername = await User.findOne({ username });
  if (existingUsername) {
    return res.status(400).json({
      success: false,
      message: "This username is already taken",
    });
  }

  // Create user — password is hashed by the pre-save hook in User model
  const user = await User.create({ username, email, password });

  sendTokenResponse(user, 201, res);
});

// ── @route   POST /api/auth/login ─────────────
// ── @access  Public ───────────────────────────
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Find user and explicitly include password (select: false by default)
  const user = await User.findOne({ email }).select("+password");

  // Use a generic message — don't reveal whether email or password was wrong
  if (!user) {
    return res.status(401).json({
      success: false,
      message: "Invalid email or password",
    });
  }

  // Check if account is active
  if (!user.isActive) {
    return res.status(401).json({
      success: false,
      message: "This account has been deactivated. Please contact support.",
    });
  }

  // Compare entered password with hashed password in DB
  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    return res.status(401).json({
      success: false,
      message: "Invalid email or password",
    });
  }

  // Update last login timestamp
  user.lastLogin = Date.now();
  await user.save({ validateBeforeSave: false });

  sendTokenResponse(user, 200, res);
});

// ── @route   GET /api/auth/me ─────────────────
// ── @access  Private (JWT required) ──────────
exports.getMe = asyncHandler(async (req, res) => {
  // req.user is attached by the protect middleware
  const user = await User.findById(req.user._id);

  res.status(200).json({
    success: true,
    user: {
      _id: user._id,
      username: user.username,
      email: user.email,
      avatar: user.avatar,
      tier: user.tier,
      location: user.location,
      stats: user.stats,
      preferences: user.preferences,
      createdAt: user.createdAt,
    },
  });
});

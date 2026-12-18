// controllers/userController.js
// ================================================
// User Controller
// Handles: Get profile, Update profile,
//          Dashboard stats, Update preferences
// All routes are PRIVATE (JWT required)
// ================================================

const User = require("../models/User");
const Trip = require("../models/Trip");
const asyncHandler = require("../utils/asyncHandler");
const bcrypt = require("bcryptjs");

// ── @route   GET /api/users/profile ──────────
// ── @access  Private ──────────────────────────
exports.getProfile = asyncHandler(async (req, res) => {
  // req.user already populated by protect middleware
  const user = await User.findById(req.user._id).select("-password");

  res.status(200).json({
    success: true,
    data: user,
  });
});

// ── @route   PUT /api/users/profile ──────────
// ── @access  Private ──────────────────────────
// Allows updating: username, avatar, location
// Password change handled separately (needs current password)
exports.updateProfile = asyncHandler(async (req, res) => {
  const { username, avatar, location } = req.body;

  // Build update object — only include fields that were sent
  const updateFields = {};
  if (username !== undefined) updateFields.username = username;
  if (avatar !== undefined)   updateFields.avatar = avatar;
  if (location !== undefined) updateFields.location = location;

  // Check new username isn't already taken by someone else
  if (username) {
    const existing = await User.findOne({
      username,
      _id: { $ne: req.user._id }, // Exclude current user from check
    });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: "This username is already taken",
      });
    }
  }

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { $set: updateFields },
    { new: true, runValidators: true }
  ).select("-password");

  res.status(200).json({
    success: true,
    message: "Profile updated successfully",
    data: user,
  });
});

// ── @route   PUT /api/users/password ─────────
// ── @access  Private ──────────────────────────
// Requires current password for security
exports.updatePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return res.status(400).json({
      success: false,
      message: "Both currentPassword and newPassword are required",
    });
  }

  if (newPassword.length < 6) {
    return res.status(400).json({
      success: false,
      message: "New password must be at least 6 characters",
    });
  }

  // Fetch user with password field (it's excluded by default)
  const user = await User.findById(req.user._id).select("+password");

  // Verify the current password is correct
  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    return res.status(401).json({
      success: false,
      message: "Current password is incorrect",
    });
  }

  // Prevent reusing the same password
  const isSame = await bcrypt.compare(newPassword, user.password);
  if (isSame) {
    return res.status(400).json({
      success: false,
      message: "New password cannot be the same as your current password",
    });
  }

  // Assign — the pre-save hook will hash it automatically
  user.password = newPassword;
  await user.save();

  res.status(200).json({
    success: true,
    message: "Password updated successfully",
  });
});

// ── @route   GET /api/users/dashboard ────────
// ── @access  Private ──────────────────────────
// Returns aggregated stats for the dashboard page
exports.getDashboard = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const now = new Date();

  // Run all queries in parallel for efficiency
  const [user, upcomingTrips, recentTrips, tripStats] = await Promise.all([
    // User profile
    User.findById(userId).select("-password"),

    // Upcoming trips (startDate in future, limit 3 for dashboard)
    Trip.find({ userId, startDate: { $gte: now }, status: { $in: ["planned", "active"] } })
      .sort({ startDate: 1 })
      .limit(3)
      .select("title destination startDate endDate status coverImage travelersCount"),

    // Past trips (completed, newest first, limit 5 for history section)
    Trip.find({ userId, status: "completed" })
      .sort({ endDate: -1 })
      .limit(5)
      .select("title destination startDate endDate totalEstimatedCost estimatedDistance"),

    // Aggregate trip stats
    Trip.aggregate([
      { $match: { userId: userId } },
      {
        $group: {
          _id: null,
          totalTrips:        { $sum: 1 },
          completedTrips:    { $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] } },
          totalExpenditure:  { $sum: "$totalEstimatedCost" },
          totalKm:           { $sum: "$estimatedDistance" },
          avgBudget:         { $avg: "$estimatedBudget" },
        },
      },
    ]),
  ]);

  // Compute efficiency score (ratio of AI-generated trips)
  const aiTripCount = await Trip.countDocuments({ userId, isAIGenerated: true });
  const totalTripCount = tripStats[0]?.totalTrips || 0;
  const efficiency = totalTripCount > 0
    ? Math.round((aiTripCount / totalTripCount) * 100)
    : 0;

  res.status(200).json({
    success: true,
    data: {
      profile: {
        _id: user._id,
        username: user.username,
        email: user.email,
        avatar: user.avatar,
        tier: user.tier,
        location: user.location,
      },
      stats: {
        totalTrips:       tripStats[0]?.totalTrips || 0,
        completedTrips:   tripStats[0]?.completedTrips || 0,
        totalExpenditure: tripStats[0]?.totalExpenditure || 0,
        totalKmTravelled: tripStats[0]?.totalKm || 0,
        avgBudget:        Math.round(tripStats[0]?.avgBudget || 0),
        travelEfficiency: efficiency,
      },
      upcomingTrips,
      recentTrips,
    },
  });
});

// ── @route   PUT /api/users/preferences ──────
// ── @access  Private ──────────────────────────
// Saves user travel preferences for AI personalization
exports.updatePreferences = asyncHandler(async (req, res) => {
  const { budgetLevel, favoriteCategories, preferredDuration } = req.body;

  const updateFields = {};
  if (budgetLevel)          updateFields["preferences.budgetLevel"] = budgetLevel;
  if (favoriteCategories)   updateFields["preferences.favoriteCategories"] = favoriteCategories;
  if (preferredDuration)    updateFields["preferences.preferredDuration"] = preferredDuration;

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { $set: updateFields },
    { new: true, runValidators: true }
  ).select("preferences");

  res.status(200).json({
    success: true,
    message: "Preferences updated successfully",
    data: user.preferences,
  });
});

// ── @route   PUT /api/users/saved-places ─────
// ── @access  Private ──────────────────────────
// Toggles a place in the savedPlaces array
exports.toggleSavedPlace = asyncHandler(async (req, res) => {
  const { place } = req.body;
  if (!place || !place.id) {
    return res.status(400).json({ success: false, message: "Place object with an ID is required" });
  }

  const user = await User.findById(req.user._id);
  const existsIndex = user.savedPlaces.findIndex((p) => p.id === place.id);

  if (existsIndex !== -1) {
    // Remove if exists
    user.savedPlaces.splice(existsIndex, 1);
  } else {
    // Add if it doesn't exist
    user.savedPlaces.push(place);
  }

  await user.save();

  res.status(200).json({
    success: true,
    message: existsIndex !== -1 ? "Removed from saved places" : "Added to saved places",
    data: user.savedPlaces,
  });
});

// controllers/tripController.js
// ================================================
// Trip Controller
// Handles: Create, Read, Update, Delete trips
// Also: Add/remove activities, update trip status
//
// All routes are PRIVATE (JWT required)
// Users can only access their OWN trips
// ================================================

const Trip = require("../models/Trip");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");

// ── @route   POST /api/trips ──────────────────
// ── @access  Private ──────────────────────────
// Saves a new trip (AI-generated or manual)
exports.createTrip = asyncHandler(async (req, res) => {
  const {
    title,
    destination,
    destinations,
    startDate,
    endDate,
    duration,
    budgetLevel,
    estimatedBudget,
    estimatedDistance,
    days,             // Structured itinerary array
    travelersCount,
    coverImage,
    isAIGenerated,
    aiPrompt,
    notes,
    tourId,
  } = req.body;

  // ── Validate itinerary structure ─────────────
  // Ensure days array has correct shape before saving
  if (days && Array.isArray(days)) {
    for (let i = 0; i < days.length; i++) {
      const day = days[i];

      if (!day.dayNumber || typeof day.dayNumber !== "number") {
        return res.status(400).json({
          success: false,
          message: `Day ${i + 1} is missing a valid dayNumber`,
        });
      }

      if (day.activities && Array.isArray(day.activities)) {
        for (let j = 0; j < day.activities.length; j++) {
          const activity = day.activities[j];
          if (!activity.title || activity.title.trim() === "") {
            return res.status(400).json({
              success: false,
              message: `Activity ${j + 1} in Day ${day.dayNumber} is missing a title`,
            });
          }
        }
      }
    }
  }

  const trip = await Trip.create({
    userId: req.user._id, // Always from JWT — users can't spoof this
    tourId: tourId || null,
    title,
    destination,
    destinations: destinations || [destination],
    startDate,
    endDate,
    duration,
    budgetLevel: budgetLevel || "standard",
    estimatedBudget: estimatedBudget || 0,
    estimatedDistance: estimatedDistance || 0,
    days: days || [],
    travelersCount: travelersCount || 1,
    coverImage: coverImage || "",
    isAIGenerated: isAIGenerated || false,
    aiPrompt: aiPrompt || "",
    notes: notes || "",
    status: "planned",
  });

  // Update user stats
  await User.findByIdAndUpdate(req.user._id, {
    $inc: { "stats.totalTrips": 1 },
  });

  res.status(201).json({
    success: true,
    message: "Trip saved successfully",
    data: trip,
  });
});

// ── @route   GET /api/trips ───────────────────
// ── @access  Private ──────────────────────────
// Returns all trips for the logged-in user
// Supports: ?status=planned|completed|active|cancelled
//           ?sort=startDate_asc | startDate_desc | newest
exports.getMyTrips = asyncHandler(async (req, res) => {
  const { status, sort } = req.query;

  // Always filter by the logged-in user's ID
  const filter = { userId: req.user._id };

  if (status) {
    filter.status = status;
  }

  let sortObj = { startDate: 1 }; // Default: soonest first
  if (sort === "startDate_desc") sortObj = { startDate: -1 };
  if (sort === "newest")         sortObj = { createdAt: -1 };

  const trips = await Trip.find(filter)
    .sort(sortObj)
    .select("-days.activities.estimatedCost"); // Lighter payload for list view

  // Separate upcoming and past trips for dashboard
  const now = new Date();
  const upcoming = trips.filter((t) => new Date(t.startDate) >= now);
  const past = trips.filter((t) => new Date(t.endDate) < now);

  res.status(200).json({
    success: true,
    count: trips.length,
    upcoming: upcoming.length,
    past: past.length,
    data: trips,
  });
});

// ── @route   GET /api/trips/:id ───────────────
// ── @access  Private ──────────────────────────
exports.getTripById = asyncHandler(async (req, res) => {
  const trip = await Trip.findById(req.params.id).populate(
    "tourId",
    "title image category"
  );

  if (!trip) {
    return res.status(404).json({
      success: false,
      message: "Trip not found",
    });
  }

  // Security: ensure the trip belongs to the requesting user
  if (trip.userId.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: "Access denied. This trip belongs to another user.",
    });
  }

  res.status(200).json({
    success: true,
    data: trip,
  });
});

// ── @route   PUT /api/trips/:id ───────────────
// ── @access  Private ──────────────────────────
// Update entire trip or specific fields
exports.updateTrip = asyncHandler(async (req, res) => {
  let trip = await Trip.findById(req.params.id);

  if (!trip) {
    return res.status(404).json({
      success: false,
      message: "Trip not found",
    });
  }

  // Ownership check
  if (trip.userId.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: "Access denied. You can only edit your own trips.",
    });
  }

  // Fields that are NOT allowed to be updated directly
  const protectedFields = ["userId", "_id", "createdAt"];
  protectedFields.forEach((field) => delete req.body[field]);

  trip = await Trip.findByIdAndUpdate(
    req.params.id,
    { $set: req.body },
    {
      new: true,           // Return updated document
      runValidators: true, // Run schema validators on update
    }
  );

  res.status(200).json({
    success: true,
    message: "Trip updated successfully",
    data: trip,
  });
});

// ── @route   DELETE /api/trips/:id ───────────
// ── @access  Private ──────────────────────────
exports.deleteTrip = asyncHandler(async (req, res) => {
  const trip = await Trip.findById(req.params.id);

  if (!trip) {
    return res.status(404).json({
      success: false,
      message: "Trip not found",
    });
  }

  // Ownership check
  if (trip.userId.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: "Access denied. You can only delete your own trips.",
    });
  }

  await Trip.findByIdAndDelete(req.params.id);

  // Decrement user trip count
  await User.findByIdAndUpdate(req.user._id, {
    $inc: { "stats.totalTrips": -1 },
  });

  res.status(200).json({
    success: true,
    message: "Trip deleted successfully",
  });
});

// ── @route   POST /api/trips/:id/activities ───
// ── @access  Private ──────────────────────────
// Add a single activity to a specific day
// Body: { dayNumber, activity: { title, description, time, icon, category, estimatedCost } }
exports.addActivity = asyncHandler(async (req, res) => {
  const { dayNumber, activity } = req.body;

  if (!dayNumber || !activity || !activity.title) {
    return res.status(400).json({
      success: false,
      message: "dayNumber and activity.title are required",
    });
  }

  const trip = await Trip.findById(req.params.id);

  if (!trip) {
    return res.status(404).json({ success: false, message: "Trip not found" });
  }

  if (trip.userId.toString() !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: "Access denied" });
  }

  // Find the target day
  const day = trip.days.find((d) => d.dayNumber === Number(dayNumber));
  if (!day) {
    return res.status(404).json({
      success: false,
      message: `Day ${dayNumber} not found in this trip`,
    });
  }

  // Add the activity to that day
  day.activities.push(activity);
  await trip.save(); // pre-save hook recalculates totalEstimatedCost

  res.status(201).json({
    success: true,
    message: "Activity added successfully",
    data: trip,
  });
});

// ── @route   DELETE /api/trips/:id/activities/:activityId ─
// ── @access  Private ──────────────────────────
// Remove a specific activity by its _id
exports.removeActivity = asyncHandler(async (req, res) => {
  const { activityId } = req.params;

  const trip = await Trip.findById(req.params.id);

  if (!trip) {
    return res.status(404).json({ success: false, message: "Trip not found" });
  }

  if (trip.userId.toString() !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: "Access denied" });
  }

  // Search all days for the activity
  let found = false;
  for (const day of trip.days) {
    const activityIndex = day.activities.findIndex(
      (a) => a._id.toString() === activityId
    );
    if (activityIndex !== -1) {
      day.activities.splice(activityIndex, 1);
      found = true;
      break;
    }
  }

  if (!found) {
    return res.status(404).json({
      success: false,
      message: "Activity not found",
    });
  }

  await trip.save();

  res.status(200).json({
    success: true,
    message: "Activity removed successfully",
    data: trip,
  });
});

// ── @route   PATCH /api/trips/:id/status ──────
// ── @access  Private ──────────────────────────
// Update only the trip status
exports.updateTripStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const validStatuses = ["draft", "planned", "active", "completed", "cancelled"];

  if (!status || !validStatuses.includes(status)) {
    return res.status(400).json({
      success: false,
      message: `Status must be one of: ${validStatuses.join(", ")}`,
    });
  }

  const trip = await Trip.findById(req.params.id);

  if (!trip) {
    return res.status(404).json({ success: false, message: "Trip not found" });
  }

  if (trip.userId.toString() !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: "Access denied" });
  }

  trip.status = status;

  // When trip is completed, update user stats
  if (status === "completed") {
    await User.findByIdAndUpdate(req.user._id, {
      $inc: {
        "stats.totalKmTravelled": trip.estimatedDistance || 0,
        "stats.totalExpenditure": trip.totalEstimatedCost || 0,
      },
    });

    // Also refresh tier
    const user = await User.findById(req.user._id);
    user.updateTier();
    await user.save();
  }

  await trip.save();

  res.status(200).json({
    success: true,
    message: `Trip status updated to "${status}"`,
    data: { status: trip.status },
  });
});

const express = require("express");
const {
  getTours,
  getFeaturedTours,
  getTourById,
  addReview,
  getCategories,
} = require("../controllers/tourController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", getTours);
router.get("/featured", getFeaturedTours);
router.get("/categories", getCategories);
router.get("/:id", getTourById);

// Protected routes
router.post("/:id/reviews", protect, addReview);

module.exports = router;

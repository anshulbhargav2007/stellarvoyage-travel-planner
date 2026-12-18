const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const router = express.Router();

const {
  generateItinerary,
  chat,
  getChatHistory,
  getChatSession,
  deleteChatSession,
  getNearbyPlaces,
  getRecommendations,
} = require("../controllers/aiController");

// Public routes
router.post("/itinerary", generateItinerary);
router.get("/nearby", getNearbyPlaces);
router.get("/recommendations", getRecommendations);

// Protected routes
router.use(protect);
router.post("/chat", chat);

router.get("/chat/history", getChatHistory);
router.get("/chat/:sessionId", getChatSession);
router.delete("/chat/:sessionId", deleteChatSession);

module.exports = router;
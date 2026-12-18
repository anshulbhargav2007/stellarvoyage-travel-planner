const express = require("express");
const { getProfile, updateProfile, updatePassword } = require("../controllers/userController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// All user routes require authentication
router.use(protect);

router.get("/profile", getProfile);
router.put("/profile", updateProfile);
router.put("/password", updatePassword);
router.put("/saved-places", require("../controllers/userController").toggleSavedPlace);

module.exports = router;

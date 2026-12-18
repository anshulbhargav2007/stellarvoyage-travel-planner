const express = require("express");
const {
  createTrip,
  getMyTrips,
  getTripById,
  updateTrip,
  deleteTrip,
  addActivity,
  removeActivity,
  updateTripStatus,
} = require("../controllers/tripController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

router.route("/")
  .post(createTrip)
  .get(getMyTrips);

router.route("/:id")
  .get(getTripById)
  .put(updateTrip)
  .delete(deleteTrip);

router.post("/:id/activities", addActivity);
router.delete("/:id/activities/:activityId", removeActivity);
router.patch("/:id/status", updateTripStatus);

module.exports = router;

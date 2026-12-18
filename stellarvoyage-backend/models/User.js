const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        "Please add a valid email",
      ],
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
      select: false,
    },
    avatar: {
      type: String,
      default: "",
    },
    tier: {
      type: String,
      enum: ["bronze", "silver", "gold", "platinum"],
      default: "bronze",
    },
    location: {
      type: String,
      default: "",
    },
    stats: {
      totalTrips: { type: Number, default: 0 },
      totalKmTravelled: { type: Number, default: 0 },
      totalExpenditure: { type: Number, default: 0 },
    },
    preferences: {
      type: [String],
      default: [],
    },
    savedPlaces: [
      {
        id: String,
        name: String,
        category: String,
        lat: Number,
        lon: Number,
        description: String,
        rating: Number,
        savedAt: { type: Date, default: Date.now },
      }
    ],
    isActive: {
      type: Boolean,
      default: true,
    },
    lastLogin: {
      type: Date,
    },
  },
  { timestamps: true }
);

// Encrypt password using bcrypt
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) {
    next();
  }

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Match user entered password to hashed password in database
userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Update tier based on stats
userSchema.methods.updateTier = function () {
  if (this.stats.totalTrips >= 20 || this.stats.totalKmTravelled >= 10000) {
    this.tier = "platinum";
  } else if (this.stats.totalTrips >= 10 || this.stats.totalKmTravelled >= 5000) {
    this.tier = "gold";
  } else if (this.stats.totalTrips >= 5 || this.stats.totalKmTravelled >= 2000) {
    this.tier = "silver";
  } else {
    this.tier = "bronze";
  }
};

module.exports = mongoose.model("User", userSchema);

const mongoose = require("mongoose");

const tripSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    tourId: { type: mongoose.Schema.Types.ObjectId, ref: "Tour", default: null },
    title: { type: String, required: true },
    destination: { type: String, required: true },
    destinations: { type: [String], default: [] },
    startDate: { type: Date },
    endDate: { type: Date },
    duration: { type: Number },
    budgetLevel: { type: String, default: "standard" },
    estimatedBudget: { type: Number, default: 0 },
    totalEstimatedCost: { type: Number, default: 0 },
    estimatedDistance: { type: Number, default: 0 },
    travelersCount: { type: Number, default: 1 },
    coverImage: { type: String, default: "" },
    isAIGenerated: { type: Boolean, default: false },
    aiPrompt: { type: String, default: "" },
    notes: { type: String, default: "" },
    status: {
      type: String,
      enum: ["draft", "planned", "active", "completed", "cancelled"],
      default: "planned",
    },
    days: [
      {
        dayNumber: { type: Number, required: true },
        theme: { type: String },
        location: { type: String },
        notes: { type: String },
        activities: [
          {
            title: { type: String, required: true },
            description: { type: String },
            time: { type: String },
            icon: { type: String },
            category: { type: String },
            location: { type: String },
            estimatedCost: { type: Number, default: 0 },
          },
        ],
      },
    ],
  },
  { timestamps: true }
);

tripSchema.pre("save", function (next) {
  let cost = 0;
  if (this.days && this.days.length > 0) {
    this.days.forEach((day) => {
      if (day.activities && day.activities.length > 0) {
        day.activities.forEach((act) => {
          cost += act.estimatedCost || 0;
        });
      }
    });
  }
  this.totalEstimatedCost = cost;
  next();
});

module.exports = mongoose.model("Trip", tripSchema);

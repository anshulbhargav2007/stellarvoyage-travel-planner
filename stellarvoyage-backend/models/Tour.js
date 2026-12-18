const mongoose = require("mongoose");

const tourSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    destination: { type: String, required: true },
    category: { type: String, required: true },
    price: { type: Number, required: true },
    duration: {
      days: { type: Number, required: true },
      nights: { type: Number, default: 0 },
    },
    rating: { type: Number, default: 0 },
    badge: { type: String, default: "" },
    bookingCount: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    image: { type: String, default: "" },
    reviews: [
      {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        username: { type: String, required: true },
        rating: { type: Number, required: true, min: 1, max: 5 },
        comment: { type: String },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    reviewCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Text index for search
tourSchema.index({ title: "text", destination: "text" });

tourSchema.methods.calculateAverageRating = function () {
  if (this.reviews.length === 0) {
    this.rating = 0;
    this.reviewCount = 0;
  } else {
    const total = this.reviews.reduce((acc, item) => item.rating + acc, 0);
    this.rating = total / this.reviews.length;
    this.reviewCount = this.reviews.length;
  }
};

module.exports = mongoose.model("Tour", tourSchema);

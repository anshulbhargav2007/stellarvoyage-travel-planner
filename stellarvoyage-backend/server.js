// server.js
// ================================================
// StellarVoyage Backend - Main Entry Point
// ================================================

// Load environment variables FIRST
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");

const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const tourRoutes = require("./routes/tourRoutes");
const tripRoutes = require("./routes/tripRoutes");
const aiRoutes = require("./routes/aiRoutes");
const userRoutes = require("./routes/userRoutes");

const errorHandler = require("./middleware/errorHandler");

connectDB();

// Initialize app
const app = express();

// Middleware
app.use(
  cors({
    origin: [
      process.env.FRONTEND_URL || "http://localhost:3000",
      "http://localhost:5173",
      "http://127.0.0.1:5173"
    ],
    credentials: true,
  })
);

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

// Rate limiters
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
});

const aiLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 200, // Increased for development
  message: { success: false, message: "Too many AI requests. Please try again later." }
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === "development" ? 1000 : 10,
});

// Test route
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "🚀 StellarVoyage API is live and running",
  });
});

app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/tours", generalLimiter, tourRoutes);
app.use("/api/trips", generalLimiter, tripRoutes);
app.use("/api/ai", aiLimiter, aiRoutes);
app.use("/api/users", generalLimiter, userRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

app.use(errorHandler);

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log("====================================");
  console.log("🚀 Server running successfully");
  console.log(`🌐 http://localhost:${PORT}`);
  console.log("====================================");
});
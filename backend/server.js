const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
require("dotenv").config();
const authRoutes = require("./routes/authRoutes");
const jobRoutes = require("./routes/jobRoutes");
const applicationRoutes = require("./routes/applicationRoutes");
const candidateProfileRoutes = require("./routes/candidateProfileRoutes");
const passwordResetRoutes = require("./routes/passwordResetRoutes");

const connectDB = require("./config/db");

const app = express();

// Connect to MongoDB
connectDB();

// Middleware
app.use(helmet());
const allowedOrigins = [
  "http://localhost:5173",
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins,
  })
);
app.use(express.json({ limit: "1mb" }));// Auth routes
app.use("/api/auth", authRoutes);
app.use("/api/auth", passwordResetRoutes);

// Job routes
app.use("/api/jobs", jobRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api/candidate-profile", candidateProfileRoutes);
// Test route
app.get("/", (req, res) => {
  res.json({
    message: "JobPortal API is running successfully 🚀",
  });
});

// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({
    message: `Route not found: ${req.originalUrl}`,
  });
});

// Centralized error handler
app.use((err, req, res, next) => {
  // Log the full error for backend debugging
  console.error("Server Error:", err);

  const statusCode = err.status || err.statusCode || 500;

  // Expose safe messages for client errors, but hide
  // internal details for unexpected server errors
  const message =
    statusCode >= 500
      ? "Internal server error"
      : err.message || "Something went wrong";

  res.status(statusCode).json({
    success: false,
    message,
  });
});

// Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
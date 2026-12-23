const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");

// Load environment variables from .env
dotenv.config();

// Connect to MongoDB
connectDB()
  .then(() => {
    console.log("✅ MongoDB connected");
  })
  .catch((err) => {
    console.error("❌ MongoDB connection failed:", err.message);
    process.exit(1);
  });

// Initialize Express app
const app = express();

// Middleware
app.use(cors());
app.use(express.json()); // parse incoming JSON requests

// ✅ Route Imports
const authRoutes = require("./routes/auth");
const studentRoutes = require("./routes/student");
const therapistRoutes = require("./routes/therapist");
const questionRoutes = require("./routes/question");
const quizRoutes = require("./routes/quiz");
const activityRoutes = require("./routes/activity");
const resultRoutes = require("./routes/result");
const attemptRoutes = require("./routes/attempt");
const reportRoutes = require("./routes/report");
const recommendationRoutes = require("./routes/recommendation");
const adaptiveRoutes = require("./routes/adaptive");
const aiRoutes = require("./routes/ai");

// ✅ Route Mounts
app.use("/api/auth", authRoutes);
app.use("/api/student", studentRoutes);
app.use("/api/therapist", therapistRoutes);
app.use("/api/questions", questionRoutes);
app.use("/api/quiz", quizRoutes);
app.use("/api/activity", activityRoutes);
app.use("/api/result", resultRoutes);
app.use("/api/attempts", attemptRoutes);
app.use("/api/report", reportRoutes);
app.use("/api/recommendation", recommendationRoutes);
app.use("/api", adaptiveRoutes);
app.use("/api/ai", aiRoutes);

// ✅ Root Test Route
app.get("/", (req, res) => {
  res.send("🎯 ALP Backend Running");
});

// ✅ Fallback for unknown routes
app.use((req, res) => {
  res.status(404).json({ message: "❌ Route not found" });
});

// ✅ Global Error Handler
app.use((err, req, res, next) => {
  console.error("🔥 Server Error:", err.stack);
  res.status(500).json({ message: "Internal Server Error", error: err.message });
});

// ✅ Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server live on PORT ${PORT}`);
});

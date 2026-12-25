
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");

const app = express();

const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: "http://localhost:5173"
}));

app.use(express.json());

// API routes
const enquiryRoutes = require("./routes/enquiryRoutes");
const appointmentRoutes = require("./routes/appointmentRoutes");

app.use("/api/enquiries", enquiryRoutes);

// Appointment API routes
app.use("/api/appointments", appointmentRoutes);

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "EnquiryFlow backend is running",
    database: "connected"
  });
});

// Start server after connecting to MongoDB
const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`EnquiryFlow backend running on port ${PORT}`);
  });
};

startServer();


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


// ==========================================
// API ROUTES
// Registers the separate workspace modules.
// ==========================================

const enquiryRoutes = require("./routes/enquiryRoutes");
const appointmentRoutes = require("./routes/appointmentRoutes");
const proposalRoutes = require("./routes/proposalRoutes");

app.use("/api/enquiries", enquiryRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/proposals", proposalRoutes);

// ==========================================
// END API ROUTES
// ==========================================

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

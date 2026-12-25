
const express = require("express");
const router = express.Router();

const {
  getAppointments,
  createAppointment,
  updateAppointment,
  updateAppointmentStatus,
} = require("../controllers/appointmentController");

// Appointment API routes
router.get("/", getAppointments);
router.post("/", createAppointment);
router.patch("/:id/status", updateAppointmentStatus);
router.patch("/:id", updateAppointment);

module.exports = router;

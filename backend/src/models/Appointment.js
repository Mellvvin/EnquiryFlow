
const mongoose = require("mongoose");

// ==========================================
// APPOINTMENT DATABASE MODEL
// Stores meetings linked to existing enquiries.
// Each enquiry can have multiple appointments.
// ==========================================

const appointmentSchema = new mongoose.Schema(
  {
    enquiry: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Enquiry",
      required: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    // Store date separately from time to avoid
    // unwanted timezone shifts in date-only values.
    date: {
      type: String,
      required: true,
      match: /^\d{4}-\d{2}-\d{2}$/,
    },

    time: {
      type: String,
      required: true,
      match: /^([01]\d|2[0-3]):[0-5]\d$/,
    },

    duration: {
      type: Number,
      default: 30,
      min: 15,
      max: 480,
    },

    type: {
      type: String,
      enum: ["In-person", "Phone", "Video call"],
      default: "Video call",
    },

    notes: {
      type: String,
      default: "",
      trim: true,
    },

    status: {
      type: String,
      enum: ["Scheduled", "Completed", "Cancelled"],
      default: "Scheduled",
    },
  },
  {
    timestamps: true,
  }
);

// ==========================================
// END APPOINTMENT DATABASE MODEL
// ==========================================

module.exports = mongoose.model("Appointment", appointmentSchema);

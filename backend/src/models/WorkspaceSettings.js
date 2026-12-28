
const mongoose = require("mongoose");

// ==========================================
// WORKSPACE SETTINGS MODEL
// Stores the business identity and regional
// preferences for the EnquiryFlow workspace.
// ==========================================

const workspaceSettingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: "primary",
      unique: true,
      required: true,
    },

    // Business identity and contact information.
    businessName: {
      type: String,
      default: "EnquiryFlow Demo",
      trim: true,
      maxlength: 100,
    },
    businessEmail: {
      type: String,
      default: "",
      trim: true,
      maxlength: 150,
    },
    phone: {
      type: String,
      default: "",
      trim: true,
      maxlength: 30,
    },
    website: {
      type: String,
      default: "",
      trim: true,
      maxlength: 200,
    },
    description: {
      type: String,
      default: "",
      trim: true,
      maxlength: 500,
    },

    // Regional preferences used by the workspace.
    defaultCurrency: {
      type: String,
      enum: ["KES", "USD", "EUR", "GBP"],
      default: "KES",
    },
    timezone: {
      type: String,
      default: "Africa/Nairobi",
      trim: true,
      maxlength: 100,
    },
    dateFormat: {
      type: String,
      enum: ["DD/MM/YYYY", "MM/DD/YYYY", "YYYY-MM-DD"],
      default: "DD/MM/YYYY",
    },
  },
  {
    timestamps: true,
  }
);

// ==========================================
// END WORKSPACE SETTINGS MODEL
// ==========================================

module.exports = mongoose.model(
  "WorkspaceSettings",
  workspaceSettingsSchema
);

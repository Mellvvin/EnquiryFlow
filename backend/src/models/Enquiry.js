const mongoose = require("mongoose");

// ENQUIRY DATABASE MODEL
// Stores contact information, pipeline status, notes, and follow-up details.
const enquirySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Contact name is required"],
      trim: true,
    },

    company: {
      type: String,
      required: [true, "Company name is required"],
      trim: true,
    },

    email: {
      type: String,
      required: [true, "Email address is required"],
      trim: true,
      lowercase: true,
    },

    phone: {
      type: String,
      default: "",
      trim: true,
    },

    service: {
      type: String,
      required: [true, "Service is required"],
      trim: true,
    },

    date: {
      type: Date,
      default: Date.now,
    },

    status: {
      type: String,
      enum: ["New", "Contacted", "Qualified", "Proposal", "Converted"],
      default: "New",
    },

    source: {
      type: String,
      enum: ["Website", "Email", "Referral", "LinkedIn", "Phone", "Walk-in"],
      default: "Website",
    },

    notes: {
      type: String,
      default: "",
      trim: true,
    },

    // FOLLOW-UP DETAILS
    // Optional date and note for the next action on this enquiry.
    followUpDate: {
      type: Date,
      default: null,
    },

    followUpNote: {
      type: String,
      default: "",
      trim: true,
    },

    initials: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Generate contact initials automatically.
enquirySchema.pre("validate", function () {
  if (this.name) {
    this.initials = this.name
      .trim()
      .split(/\s+/)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  }
});

// END ENQUIRY DATABASE MODEL

module.exports = mongoose.model("Enquiry", enquirySchema);
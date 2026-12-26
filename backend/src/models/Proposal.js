
const mongoose = require("mongoose");
const crypto = require("crypto");

// ==========================================
// PROPOSAL MODEL
// Stores business proposals linked to enquiries.
// ==========================================

const proposalSchema = new mongoose.Schema(
  {
    // Related EnquiryFlow record.
    enquiry: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Enquiry",
      required: true,
    },

    // Unique reference generated when a proposal is created.
    reference: {
      type: String,
      unique: true,
      trim: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    amount: {
      type: Number,
      required: true,
      min: 0,
    },

    currency: {
      type: String,
      default: "KES",
      enum: ["KES", "USD", "EUR", "GBP"],
    },

    description: {
      type: String,
      trim: true,
      default: "",
      maxlength: 10000,
    },

    issueDate: {
      type: String,
      required: true,
    },

    validUntil: {
      type: String,
      required: true,
    },

    status: {
      type: String,
      enum: ["Draft", "Sent", "Accepted", "Rejected", "Expired"],
      default: "Draft",
    },
  },
  {
    timestamps: true,
  }
);

// Generate a readable reference for new proposals.
proposalSchema.pre("validate", function () {
  if (!this.reference) {
    const date = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const suffix = crypto.randomBytes(3).toString("hex").toUpperCase();

    this.reference = `PROP-${date}-${suffix}`;
  }
});

// ==========================================
// END PROPOSAL MODEL
// ==========================================

module.exports = mongoose.model("Proposal", proposalSchema);

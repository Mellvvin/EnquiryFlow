
const mongoose = require("mongoose");

const activitySchema = new mongoose.Schema(
  {
    enquiry: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Enquiry",
      required: true,
    },

    action: {
      type: String,
      enum: ["created", "updated", "status_changed"],
      required: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },

    fromStatus: {
      type: String,
      default: null,
    },

    toStatus: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Activity", activitySchema);

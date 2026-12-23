
const express = require("express");

const router = express.Router();

const {
  getEnquiries,
  getEnquiryById,
  createEnquiry,
  updateEnquiryStatus,
  updateEnquiry,
} = require("../controllers/enquiryController");

const {
  getEnquiryActivities,
} = require("../controllers/activityController");

// Enquiry routes
router.get("/", getEnquiries);
router.get("/:id", getEnquiryById);
router.post("/", createEnquiry);
router.patch("/:id/status", updateEnquiryStatus);
router.patch("/:id", updateEnquiry);

// Activity history route
router.get("/:enquiryId/activities", getEnquiryActivities);

module.exports = router;

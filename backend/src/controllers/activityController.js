
const Activity = require("../models/Activity");

// Get activity history for one enquiry
const getEnquiryActivities = async (req, res) => {
  try {
    const activities = await Activity.find({
      enquiry: req.params.enquiryId,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: activities.length,
      data: activities,
    });
  } catch (error) {
    console.error("Error fetching activity history:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve activity history.",
    });
  }
};

// Record a new activity
const createActivity = async ({
  enquiry,
  action,
  description,
  fromStatus = null,
  toStatus = null,
}) => {
  return await Activity.create({
    enquiry,
    action,
    description,
    fromStatus,
    toStatus,
  });
};

module.exports = {
  getEnquiryActivities,
  createActivity,
};

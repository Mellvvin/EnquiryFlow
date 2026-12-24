const mongoose = require("mongoose");
const Enquiry = require("../models/Enquiry");
const { createActivity } = require("./activityController");

// ENQUIRY RESPONSE FORMATTER
// Keeps the enquiry data returned by every endpoint consistent.
const formatEnquiry = (enquiry) => ({
  id: enquiry._id.toString(),
  name: enquiry.name,
  company: enquiry.company,
  email: enquiry.email,
  phone: enquiry.phone,
  service: enquiry.service,
  date: enquiry.date,
  status: enquiry.status,
  source: enquiry.source,
  notes: enquiry.notes,
  followUpDate: enquiry.followUpDate,
  followUpNote: enquiry.followUpNote,
  initials: enquiry.initials,
  createdAt: enquiry.createdAt,
  updatedAt: enquiry.updatedAt,
});

// END ENQUIRY RESPONSE FORMATTER


// GET ALL ENQUIRIES
const getEnquiries = async (req, res) => {
  try {
    const enquiries = await Enquiry.find().sort({ createdAt: -1 });
    const formattedEnquiries = enquiries.map(formatEnquiry);

    res.status(200).json({
      success: true,
      count: formattedEnquiries.length,
      data: formattedEnquiries,
    });
  } catch (error) {
    console.error("Get enquiries error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve enquiries.",
    });
  }
};


// GET ONE ENQUIRY
const getEnquiryById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid enquiry ID.",
      });
    }

    const enquiry = await Enquiry.findById(req.params.id);

    if (!enquiry) {
      return res.status(404).json({
        success: false,
        message: "Enquiry not found.",
      });
    }

    res.status(200).json({
      success: true,
      data: formatEnquiry(enquiry),
    });
  } catch (error) {
    console.error("Get enquiry error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve enquiry.",
    });
  }
};


// CREATE ENQUIRY
const createEnquiry = async (req, res) => {
  try {
    const { name, company, email, phone, service, source, notes } = req.body;

    if (!name || !company || !email || !service) {
      return res.status(400).json({
        success: false,
        message: "Name, company, email, and service are required.",
      });
    }

    const enquiry = await Enquiry.create({
      name,
      company,
      email,
      phone,
      service,
      source,
      notes,
    });

    // Record enquiry creation in the activity collection.
    await createActivity({
      enquiry: enquiry._id,
      action: "created",
      description: `${enquiry.name} was added as a new enquiry.`,
    });

    res.status(201).json({
      success: true,
      message: "Enquiry created successfully.",
      data: formatEnquiry(enquiry),
    });
  } catch (error) {
    console.error("Create enquiry error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create enquiry.",
    });
  }
};


// UPDATE ENQUIRY STATUS
const updateEnquiryStatus = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid enquiry ID.",
      });
    }

    const { status } = req.body;

    const allowedStatuses = [
      "New",
      "Contacted",
      "Qualified",
      "Proposal",
      "Converted",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid enquiry status.",
      });
    }

    const enquiry = await Enquiry.findById(req.params.id);

    if (!enquiry) {
      return res.status(404).json({
        success: false,
        message: "Enquiry not found.",
      });
    }

    const oldStatus = enquiry.status;

    // Avoid recording an activity if the status hasn't changed.
    if (oldStatus === status) {
      return res.status(200).json({
        success: true,
        message: "Enquiry status is unchanged.",
        data: formatEnquiry(enquiry),
      });
    }

    enquiry.status = status;
    await enquiry.save();

    // Record the status change in the activity collection.
    await createActivity({
      enquiry: enquiry._id,
      action: "status_changed",
      description: `Status changed from ${oldStatus} to ${status}.`,
      fromStatus: oldStatus,
      toStatus: status,
    });

    res.status(200).json({
      success: true,
      message: "Enquiry status updated successfully.",
      data: formatEnquiry(enquiry),
    });
  } catch (error) {
    console.error("Update enquiry status error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update enquiry status.",
    });
  }
};


// UPDATE ENQUIRY DETAILS AND FOLLOW-UP
const updateEnquiry = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid enquiry ID.",
      });
    }

    const enquiry = await Enquiry.findById(req.params.id);

    if (!enquiry) {
      return res.status(404).json({
        success: false,
        message: "Enquiry not found.",
      });
    }

    // Track whether the request is updating contact details.
    // Follow-up-only requests do not need to send contact fields.
    const detailFields = [
      "name",
      "company",
      "email",
      "phone",
      "service",
      "source",
      "notes",
    ];

    const isUpdatingDetails = detailFields.some((field) =>
      Object.prototype.hasOwnProperty.call(req.body, field)
    );

    // UPDATE CONTACT DETAILS
    if (isUpdatingDetails) {
      const {
        name,
        company,
        email,
        phone,
        service,
        source,
        notes,
      } = req.body;

      const updatedName = name ?? enquiry.name;
      const updatedCompany = company ?? enquiry.company;
      const updatedEmail = email ?? enquiry.email;
      const updatedService = service ?? enquiry.service;

      if (
        !String(updatedName).trim() ||
        !String(updatedCompany).trim() ||
        !String(updatedEmail).trim() ||
        !String(updatedService).trim()
      ) {
        return res.status(400).json({
          success: false,
          message: "Name, company, email, and service are required.",
        });
      }

      enquiry.name = updatedName;
      enquiry.company = updatedCompany;
      enquiry.email = updatedEmail;
      enquiry.phone = phone ?? enquiry.phone;
      enquiry.service = updatedService;
      enquiry.source = source ?? enquiry.source;
      enquiry.notes = notes ?? enquiry.notes;
    }

    // UPDATE FOLLOW-UP DATE
    // An empty date or null clears the existing follow-up date.
    if (
      Object.prototype.hasOwnProperty.call(req.body, "followUpDate")
    ) {
      if (req.body.followUpDate === null || req.body.followUpDate === "") {
        enquiry.followUpDate = null;
      } else {
        const parsedDate = new Date(req.body.followUpDate);

        if (Number.isNaN(parsedDate.getTime())) {
          return res.status(400).json({
            success: false,
            message: "Invalid follow-up date.",
          });
        }

        enquiry.followUpDate = parsedDate;
      }
    }

    // UPDATE FOLLOW-UP NOTE
    if (
      Object.prototype.hasOwnProperty.call(req.body, "followUpNote")
    ) {
      enquiry.followUpNote = String(req.body.followUpNote ?? "").trim();
    }

    await enquiry.save();

    // Only log a generic details activity when contact details were changed.
    // Follow-up-only saves are not logged as generic enquiry edits.
    if (isUpdatingDetails) {
      await createActivity({
        enquiry: enquiry._id,
        action: "updated",
        description: `${enquiry.name}'s enquiry details were updated.`,
      });
    }

    res.status(200).json({
      success: true,
      message: "Enquiry updated successfully.",
      data: formatEnquiry(enquiry),
    });
  } catch (error) {
    console.error("Update enquiry error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update enquiry.",
    });
  }
};


// EXPORT ENQUIRY CONTROLLERS
module.exports = {
  getEnquiries,
  getEnquiryById,
  createEnquiry,
  updateEnquiryStatus,
  updateEnquiry,
};

// END EXPORT ENQUIRY CONTROLLERS
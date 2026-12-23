
const mongoose = require("mongoose");
const Enquiry = require("../models/Enquiry");
const { createActivity } = require("./activityController");

// GET all enquiries
const getEnquiries = async (req, res) => {
  try {
    const enquiries = await Enquiry.find().sort({ createdAt: -1 });

    const formattedEnquiries = enquiries.map((enquiry) => ({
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
      initials: enquiry.initials,
      createdAt: enquiry.createdAt,
      updatedAt: enquiry.updatedAt,
    }));

    res.status(200).json({
      success: true,
      count: formattedEnquiries.length,
      data: formattedEnquiries,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve enquiries.",
    });
  }
};

// GET one enquiry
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
      data: {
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
        initials: enquiry.initials,
        createdAt: enquiry.createdAt,
        updatedAt: enquiry.updatedAt,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve enquiry.",
    });
  }
};

// CREATE enquiry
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

    // Record enquiry creation in the activity collection
    await createActivity({
      enquiry: enquiry._id,
      action: "created",
      description: `${enquiry.name} was added as a new enquiry.`,
    });

    res.status(201).json({
      success: true,
      message: "Enquiry created successfully.",
      data: {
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
        initials: enquiry.initials,
        createdAt: enquiry.createdAt,
        updatedAt: enquiry.updatedAt,
      },
    });
  } catch (error) {
    console.error("Create enquiry error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create enquiry.",
    });
  }
};


// UPDATE enquiry status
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

    // Avoid recording an activity if the status hasn't changed
    if (oldStatus === status) {
      return res.status(200).json({
        success: true,
        message: "Enquiry status is unchanged.",
        data: {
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
          initials: enquiry.initials,
        },
      });
    }

    enquiry.status = status;
    await enquiry.save();

    // Record status change in the activity collection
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
      data: {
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
        initials: enquiry.initials,
      },
    });
  } catch (error) {
    console.error("Update enquiry status error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update enquiry status.",
    });
  }
};



// UPDATE enquiry details
const updateEnquiry = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid enquiry ID.",
      });
    }

    const {
      name,
      company,
      email,
      phone,
      service,
      source,
      notes,
    } = req.body;

    if (!name || !company || !email || !service) {
      return res.status(400).json({
        success: false,
        message: "Name, company, email, and service are required.",
      });
    }

    const enquiry = await Enquiry.findById(req.params.id);

    if (!enquiry) {
      return res.status(404).json({
        success: false,
        message: "Enquiry not found.",
      });
    }

    enquiry.name = name;
    enquiry.company = company;
    enquiry.email = email;
    enquiry.phone = phone || "";
    enquiry.service = service;
    enquiry.source = source || "Website";
    enquiry.notes = notes || "";

    await enquiry.save();

    // Record enquiry update in the activity collection
    await createActivity({
      enquiry: enquiry._id,
      action: "updated",
      description: `${enquiry.name}'s enquiry details were updated.`,
    });

    res.status(200).json({
      success: true,
      message: "Enquiry updated successfully.",
      data: {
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
        initials: enquiry.initials,
        createdAt: enquiry.createdAt,
        updatedAt: enquiry.updatedAt,
      },
    });
  } catch (error) {
    console.error("Update enquiry error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update enquiry.",
    });
  }
};


module.exports = {
  getEnquiries,
  getEnquiryById,
  createEnquiry,
  updateEnquiryStatus,
  updateEnquiry,
};

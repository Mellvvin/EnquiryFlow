
const mongoose = require("mongoose");
const Proposal = require("../models/Proposal");
const Enquiry = require("../models/Enquiry");

// ==========================================
// PROPOSAL VALIDATION HELPERS
// ==========================================

const validStatuses = [
  "Draft",
  "Sent",
  "Accepted",
  "Rejected",
  "Expired",
];

const validCurrencies = ["KES", "USD", "EUR", "GBP"];

const isValidDate = (value) => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
};

const validateProposal = (data) => {
  if (data.enquiry !== undefined && !mongoose.isValidObjectId(data.enquiry)) {
    return "Please select a valid enquiry.";
  }

  if (
    data.title !== undefined &&
    (typeof data.title !== "string" || !data.title.trim() || data.title.length > 150)
  ) {
    return "Proposal title is required and must not exceed 150 characters.";
  }

  if (
    data.amount !== undefined &&
    (!Number.isFinite(Number(data.amount)) || Number(data.amount) < 0)
  ) {
    return "Please enter a valid proposal amount.";
  }

  if (
    data.currency !== undefined &&
    !validCurrencies.includes(data.currency)
  ) {
    return "Please select a supported currency.";
  }

  if (
    data.description !== undefined &&
    (typeof data.description !== "string" || data.description.length > 10000)
  ) {
    return "Proposal description must not exceed 10,000 characters.";
  }

  if (data.issueDate !== undefined && !isValidDate(data.issueDate)) {
    return "Please enter a valid issue date.";
  }

  if (data.validUntil !== undefined && !isValidDate(data.validUntil)) {
    return "Please enter a valid expiry date.";
  }

  if (
    data.status !== undefined &&
    !validStatuses.includes(data.status)
  ) {
    return "Please select a valid proposal status.";
  }

  return null;
};

// ==========================================
// POPULATE RELATED ENQUIRY
// ==========================================

const proposalQuery = (query) =>
  query.populate("enquiry", "name company email phone status");

// ==========================================
// GET ALL PROPOSALS
// ==========================================

const getProposals = async (req, res) => {
  try {
    const proposals = await proposalQuery(
      Proposal.find()
    ).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: proposals.length,
      data: proposals,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve proposals.",
    });
  }
};

// ==========================================
// GET ONE PROPOSAL
// ==========================================

const getProposal = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid proposal ID.",
      });
    }

    const proposal = await proposalQuery(
      Proposal.findById(req.params.id)
    );

    if (!proposal) {
      return res.status(404).json({
        success: false,
        message: "Proposal not found.",
      });
    }

    res.status(200).json({
      success: true,
      data: proposal,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve proposal.",
    });
  }
};

// ==========================================
// CREATE PROPOSAL
// ==========================================

const createProposal = async (req, res) => {
  try {
    const validationError = validateProposal(req.body);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const {
      enquiry,
      title,
      amount,
      currency,
      description,
      issueDate,
      validUntil,
      status,
    } = req.body;

    if (!enquiry || !title || amount === undefined || !issueDate || !validUntil) {
      return res.status(400).json({
        success: false,
        message: "Enquiry, title, amount, issue date and validity date are required.",
      });
    }

    if (validUntil < issueDate) {
      return res.status(400).json({
        success: false,
        message: "The validity date cannot be earlier than the issue date.",
      });
    }

    const relatedEnquiry = await Enquiry.findById(enquiry);

    if (!relatedEnquiry) {
      return res.status(404).json({
        success: false,
        message: "The selected enquiry could not be found.",
      });
    }

    const proposal = await Proposal.create({
      enquiry,
      title: title.trim(),
      amount: Number(amount),
      currency: currency || "KES",
      description: description || "",
      issueDate,
      validUntil,
      status: status || "Draft",
    });

    const populatedProposal = await proposalQuery(
      Proposal.findById(proposal._id)
    );

    res.status(201).json({
      success: true,
      message: "Proposal created successfully.",
      data: populatedProposal,
    });
  } catch (error) {
    console.error("Create proposal error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create proposal.",
    });
  }
};

// ==========================================
// UPDATE PROPOSAL DETAILS
// ==========================================

const updateProposal = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid proposal ID.",
      });
    }

    const allowedFields = [
      "enquiry",
      "title",
      "amount",
      "currency",
      "description",
      "issueDate",
      "validUntil",
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const validationError = validateProposal(updates);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    if (updates.amount !== undefined) {
      updates.amount = Number(updates.amount);
    }

    if (updates.title !== undefined) {
      updates.title = updates.title.trim();
    }

    const existingProposal = await Proposal.findById(req.params.id);

    if (!existingProposal) {
      return res.status(404).json({
        success: false,
        message: "Proposal not found.",
      });
    }

    if (updates.enquiry) {
      const relatedEnquiry = await Enquiry.findById(updates.enquiry);

      if (!relatedEnquiry) {
        return res.status(404).json({
          success: false,
          message: "The selected enquiry could not be found.",
        });
      }
    }

    const issueDate = updates.issueDate || existingProposal.issueDate;
    const validUntil = updates.validUntil || existingProposal.validUntil;

    if (validUntil < issueDate) {
      return res.status(400).json({
        success: false,
        message: "The validity date cannot be earlier than the issue date.",
      });
    }

    const updatedProposal = await Proposal.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    const populatedProposal = await proposalQuery(
      Proposal.findById(updatedProposal._id)
    );

    res.status(200).json({
      success: true,
      message: "Proposal updated successfully.",
      data: populatedProposal,
    });
  } catch (error) {
    console.error("Update proposal error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update proposal.",
    });
  }
};

// ==========================================
// UPDATE PROPOSAL STATUS
// ==========================================

const updateProposalStatus = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid proposal ID.",
      });
    }

    const { status } = req.body;
    const validationError = validateProposal({ status });

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const proposal = await Proposal.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!proposal) {
      return res.status(404).json({
        success: false,
        message: "Proposal not found.",
      });
    }

    const populatedProposal = await proposalQuery(
      Proposal.findById(proposal._id)
    );

    res.status(200).json({
      success: true,
      message: "Proposal status updated successfully.",
      data: populatedProposal,
    });
  } catch (error) {
    console.error("Update proposal status error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update proposal status.",
    });
  }
};

// ==========================================
// EXPORT PROPOSAL CONTROLLER FUNCTIONS
// ==========================================

module.exports = {
  getProposals,
  getProposal,
  createProposal,
  updateProposal,
  updateProposalStatus,
};

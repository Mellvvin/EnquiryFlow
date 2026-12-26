
const express = require("express");
const router = express.Router();

const {
  getProposals,
  getProposal,
  createProposal,
  updateProposal,
  updateProposalStatus,
} = require("../controllers/proposalController");

// ==========================================
// PROPOSAL API ROUTES
// ==========================================

// Retrieve all proposals.
router.get("/", getProposals);

// Create a proposal.
router.post("/", createProposal);

// Update proposal status.
router.patch("/:id/status", updateProposalStatus);

// Retrieve one proposal.
router.get("/:id", getProposal);

// Edit proposal details.
router.patch("/:id", updateProposal);

// ==========================================
// END PROPOSAL API ROUTES
// ==========================================

module.exports = router;

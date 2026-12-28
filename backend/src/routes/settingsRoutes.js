
const express = require("express");

const {
  getWorkspaceSettings,
  updateWorkspaceSettings,
} = require("../controllers/settingsController");

// ==========================================
// WORKSPACE SETTINGS ROUTES
// ==========================================

const router = express.Router();

router.get("/", getWorkspaceSettings);
router.put("/", updateWorkspaceSettings);

// ==========================================
// END WORKSPACE SETTINGS ROUTES
// ==========================================

module.exports = router;

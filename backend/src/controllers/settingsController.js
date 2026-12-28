
const WorkspaceSettings = require("../models/WorkspaceSettings");

// ==========================================
// WORKSPACE SETTINGS DEFAULTS
// ==========================================

const DEFAULT_SETTINGS = {
  businessName: "EnquiryFlow Demo",
  businessEmail: "",
  phone: "",
  website: "",
  description: "",
  defaultCurrency: "KES",
  timezone: "Africa/Nairobi",
  dateFormat: "DD/MM/YYYY",
};

const ALLOWED_CURRENCIES = ["KES", "USD", "EUR", "GBP"];

const ALLOWED_DATE_FORMATS = [
  "DD/MM/YYYY",
  "MM/DD/YYYY",
  "YYYY-MM-DD",
];

// ==========================================
// SETTINGS VALIDATION
// ==========================================

const validateSettings = (data) => {
  if (
    data.businessName !== undefined &&
    (
      typeof data.businessName !== "string" ||
      !data.businessName.trim() ||
      data.businessName.length > 100
    )
  ) {
    return "Business name is required and must not exceed 100 characters.";
  }

  if (
    data.businessEmail !== undefined &&
    (
      typeof data.businessEmail !== "string" ||
      data.businessEmail.length > 150
    )
  ) {
    return "Please enter a valid business email.";
  }

  if (
    data.phone !== undefined &&
    (
      typeof data.phone !== "string" ||
      data.phone.length > 30
    )
  ) {
    return "Business phone must not exceed 30 characters.";
  }

  if (
    data.website !== undefined &&
    (
      typeof data.website !== "string" ||
      data.website.length > 200
    )
  ) {
    return "Website must not exceed 200 characters.";
  }

  if (
    data.description !== undefined &&
    (
      typeof data.description !== "string" ||
      data.description.length > 500
    )
  ) {
    return "Business description must not exceed 500 characters.";
  }

  if (
    data.defaultCurrency !== undefined &&
    !ALLOWED_CURRENCIES.includes(data.defaultCurrency)
  ) {
    return "Please select a supported default currency.";
  }

  if (
    data.dateFormat !== undefined &&
    !ALLOWED_DATE_FORMATS.includes(data.dateFormat)
  ) {
    return "Please select a supported date format.";
  }

  if (data.timezone !== undefined) {
    if (
      typeof data.timezone !== "string" ||
      !data.timezone.trim() ||
      data.timezone.length > 100
    ) {
      return "Please enter a valid timezone.";
    }

    // Use the runtime's timezone database to validate the value.
    try {
      new Intl.DateTimeFormat("en", {
        timeZone: data.timezone,
      });
    } catch {
      return "The selected timezone is not recognised.";
    }
  }

  return null;
};

// ==========================================
// GET WORKSPACE SETTINGS
// Creates the initial settings record if one
// does not exist and identifies that first load.
// ==========================================

const getWorkspaceSettings = async (req, res) => {
  try {
    let settings = await WorkspaceSettings.findOne({
      key: "primary",
    });

    const isNew = !settings;

    if (!settings) {
      settings = await WorkspaceSettings.create({
        key: "primary",
        ...DEFAULT_SETTINGS,
      });
    }

    res.status(200).json({
      success: true,
      isNew,
      data: settings,
    });
  } catch (error) {
    console.error("Get workspace settings error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve workspace settings.",
    });
  }
};

// ==========================================
// UPDATE WORKSPACE SETTINGS
// Only explicitly supported settings fields
// can be changed through this endpoint.
// ==========================================

const updateWorkspaceSettings = async (req, res) => {
  try {
    const allowedFields = [
      "businessName",
      "businessEmail",
      "phone",
      "website",
      "description",
      "defaultCurrency",
      "timezone",
      "dateFormat",
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const validationError = validateSettings(updates);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    // Normalise text fields before saving.
    [
      "businessName",
      "businessEmail",
      "phone",
      "website",
      "description",
      "timezone",
    ].forEach((field) => {
      if (updates[field] !== undefined) {
        updates[field] = updates[field].trim();
      }
    });

    const settings = await WorkspaceSettings.findOneAndUpdate(
      { key: "primary" },
      {
        $set: updates,
        $setOnInsert: {
          key: "primary",
        },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    res.status(200).json({
      success: true,
      message: "Workspace settings saved successfully.",
      data: settings,
    });
  } catch (error) {
    console.error("Update workspace settings error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to save workspace settings.",
    });
  }
};

// ==========================================
// EXPORT SETTINGS CONTROLLER FUNCTIONS
// ==========================================

module.exports = {
  getWorkspaceSettings,
  updateWorkspaceSettings,
};

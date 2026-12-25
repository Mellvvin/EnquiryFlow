
const mongoose = require("mongoose");
const Appointment = require("../models/Appointment");
const Enquiry = require("../models/Enquiry");

// ==========================================
// APPOINTMENT RESPONSE HELPER
// Includes the associated enquiry details.
// ==========================================

const populateAppointment = (query) =>
  query.populate("enquiry", "name company email status initials");

// ==========================================
// VALIDATE APPOINTMENT INPUT
// ==========================================

const validateAppointment = (data) => {
  const { enquiry, title, date, time, duration, type } = data;

  if (
    !enquiry ||
    !String(title || "").trim() ||
    !date ||
    !time
  ) {
    return "Enquiry, title, date and time are required.";
  }

  if (!mongoose.isValidObjectId(enquiry)) {
    return "Invalid enquiry selection.";
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return "Invalid appointment date.";
  }

  const parsedDate = new Date(`${date}T00:00:00`);

  if (
    Number.isNaN(parsedDate.getTime()) ||
    parsedDate.toISOString().slice(0, 10) !== date
  ) {
    return "Invalid appointment date.";
  }

  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
    return "Invalid appointment time.";
  }

  if (
    duration !== undefined &&
    (!Number.isInteger(Number(duration)) ||
      Number(duration) < 15 ||
      Number(duration) > 480)
  ) {
    return "Duration must be between 15 and 480 minutes.";
  }

  if (
    type !== undefined &&
    !["In-person", "Phone", "Video call"].includes(type)
  ) {
    return "Invalid appointment type.";
  }

  return null;
};

// ==========================================
// GET ALL APPOINTMENTS
// ==========================================

const getAppointments = async (req, res) => {
  try {
    const appointments = await populateAppointment(
      Appointment.find()
    ).sort({ date: 1, time: 1 });

    res.status(200).json({
      success: true,
      count: appointments.length,
      data: appointments,
    });
  } catch (error) {
    console.error("Get appointments error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve appointments.",
    });
  }
};

// ==========================================
// CREATE APPOINTMENT
// ==========================================

const createAppointment = async (req, res) => {
  try {
    const validationError = validateAppointment(req.body);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const enquiryExists = await Enquiry.exists({
      _id: req.body.enquiry,
    });

    if (!enquiryExists) {
      return res.status(404).json({
        success: false,
        message: "Selected enquiry was not found.",
      });
    }

    const appointment = await Appointment.create({
      enquiry: req.body.enquiry,
      title: req.body.title.trim(),
      date: req.body.date,
      time: req.body.time,
      duration: Number(req.body.duration || 30),
      type: req.body.type || "Video call",
      notes: req.body.notes || "",
    });

    const populatedAppointment = await populateAppointment(
      Appointment.findById(appointment._id)
    );

    res.status(201).json({
      success: true,
      message: "Appointment created successfully.",
      data: populatedAppointment,
    });
  } catch (error) {
    console.error("Create appointment error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create appointment.",
    });
  }
};

// ==========================================
// UPDATE APPOINTMENT
// ==========================================

const updateAppointment = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment ID.",
      });
    }

    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found.",
      });
    }

    const updatedData = {
      enquiry: req.body.enquiry ?? appointment.enquiry,
      title: req.body.title ?? appointment.title,
      date: req.body.date ?? appointment.date,
      time: req.body.time ?? appointment.time,
      duration: req.body.duration ?? appointment.duration,
      type: req.body.type ?? appointment.type,
    };

    const validationError = validateAppointment(updatedData);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    if (req.body.enquiry) {
      const enquiryExists = await Enquiry.exists({
        _id: req.body.enquiry,
      });

      if (!enquiryExists) {
        return res.status(404).json({
          success: false,
          message: "Selected enquiry was not found.",
        });
      }
    }

    appointment.enquiry = updatedData.enquiry;
    appointment.title = updatedData.title.trim();
    appointment.date = updatedData.date;
    appointment.time = updatedData.time;
    appointment.duration = Number(updatedData.duration);
    appointment.type = updatedData.type;

    if (req.body.notes !== undefined) {
      appointment.notes = req.body.notes;
    }

    await appointment.save();

    const populatedAppointment = await populateAppointment(
      Appointment.findById(appointment._id)
    );

    res.status(200).json({
      success: true,
      message: "Appointment updated successfully.",
      data: populatedAppointment,
    });
  } catch (error) {
    console.error("Update appointment error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update appointment.",
    });
  }
};

// ==========================================
// UPDATE APPOINTMENT STATUS
// ==========================================

const updateAppointmentStatus = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment ID.",
      });
    }

    const allowedStatuses = [
      "Scheduled",
      "Completed",
      "Cancelled",
    ];

    if (!allowedStatuses.includes(req.body.status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment status.",
      });
    }

    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true, runValidators: true }
    );

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found.",
      });
    }

    const populatedAppointment = await populateAppointment(
      Appointment.findById(appointment._id)
    );

    res.status(200).json({
      success: true,
      message: "Appointment status updated.",
      data: populatedAppointment,
    });
  } catch (error) {
    console.error("Update appointment status error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update appointment status.",
    });
  }
};

// ==========================================
// EXPORT APPOINTMENT CONTROLLERS
// ==========================================

module.exports = {
  getAppointments,
  createAppointment,
  updateAppointment,
  updateAppointmentStatus,
};

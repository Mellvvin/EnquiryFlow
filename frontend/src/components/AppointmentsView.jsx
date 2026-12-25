
import { useEffect, useMemo, useState } from "react";
import "./AppointmentsView.css";
import Icon from "./Icon";

const API_URL = "http://localhost:5000/api";

// ==========================================
// APPOINTMENTS VIEW
// Creates, edits and manages appointments
// linked to existing EnquiryFlow records.
// ==========================================

function AppointmentsView({ enquiries, onSelectEnquiry }) {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [filter, setFilter] = useState("All");

  const EMPTY_FORM = {
    enquiry: "",
    title: "",
    date: new Date().toLocaleDateString("en-CA"),
    time: "09:00",
    duration: 30,
    type: "Video call",
    notes: "",
  };

  const [form, setForm] = useState(EMPTY_FORM);

  // ==========================================
  // LOAD APPOINTMENTS
  // ==========================================

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/appointments`);
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not load appointments.");
      }

      setAppointments(result.data);
    } catch (err) {
      setError(err.message || "Could not connect to appointments.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  // ==========================================
  // FORM HANDLING
  // ==========================================

  const updateForm = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const openCreateForm = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      date: new Date().toLocaleDateString("en-CA"),
    });
    setShowForm(true);
  };

  const openEditForm = (appointment) => {
    setEditingId(appointment._id);

    setForm({
      enquiry: appointment.enquiry?._id || appointment.enquiry || "",
      title: appointment.title || "",
      date: appointment.date || "",
      time: appointment.time || "09:00",
      duration: appointment.duration || 30,
      type: appointment.type || "Video call",
      notes: appointment.notes || "",
    });

    setShowForm(true);
  };

  // ==========================================
  // SAVE APPOINTMENT
  // ==========================================

  const saveAppointment = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");

      const response = await fetch(
        editingId
          ? `${API_URL}/appointments/${editingId}`
          : `${API_URL}/appointments`,
        {
          method: editingId ? "PATCH" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...form,
            duration: Number(form.duration),
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to save appointment.");
      }

      await fetchAppointments();

      setShowForm(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
    } catch (err) {
      setError(err.message || "Could not save appointment.");
    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // UPDATE APPOINTMENT STATUS
  // ==========================================

  const changeStatus = async (id, status) => {
    try {
      setError("");

      const response = await fetch(
        `${API_URL}/appointments/${id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not update appointment.");
      }

      await fetchAppointments();
    } catch (err) {
      setError(err.message || "Could not update appointment.");
    }
  };

  // ==========================================
  // DATE AND TIME HELPERS
  // ==========================================

  const getAppointmentDate = (appointment) =>
    new Date(`${appointment.date}T${appointment.time}:00`);

  const formatDate = (dateString) => {
    const date = new Date(`${dateString}T00:00:00`);

    return date.toLocaleDateString("en-GB", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const formatTime = (time) => {
    const [hours, minutes] = time.split(":");
    const date = new Date();
    date.setHours(Number(hours), Number(minutes), 0, 0);

    return date.toLocaleTimeString("en-GB", {
      hour: "numeric",
      minute: "2-digit",
    });
  };

  // ==========================================
  // APPOINTMENT GROUPING
  // ==========================================

  const groupedAppointments = useMemo(() => {
    const now = new Date();

    const upcoming = [];
    const past = [];
    const cancelled = [];

    appointments.forEach((appointment) => {
      if (appointment.status === "Cancelled") {
        cancelled.push(appointment);
      } else if (
        appointment.status === "Completed" ||
        getAppointmentDate(appointment) < now
      ) {
        past.push(appointment);
      } else {
        upcoming.push(appointment);
      }
    });

    upcoming.sort(
      (a, b) =>
        getAppointmentDate(a) - getAppointmentDate(b)
    );

    past.sort(
      (a, b) =>
        getAppointmentDate(b) - getAppointmentDate(a)
    );

    cancelled.sort(
      (a, b) =>
        getAppointmentDate(b) - getAppointmentDate(a)
    );

    return { upcoming, past, cancelled };
  }, [appointments]);

  const visibleAppointments = useMemo(() => {
    if (filter === "Upcoming") return groupedAppointments.upcoming;
    if (filter === "Past") return groupedAppointments.past;
    if (filter === "Cancelled") return groupedAppointments.cancelled;

    return appointments;
  }, [filter, appointments, groupedAppointments]);

  // ==========================================
  // APPOINTMENT CARD
  // ==========================================

  const renderAppointment = (appointment) => (
    <article className="appointment-card" key={appointment._id}>
      <div className="appointment-date-block">
        <strong>
          {new Date(`${appointment.date}T00:00:00`).getDate()}
        </strong>
        <span>
          {new Date(`${appointment.date}T00:00:00`)
            .toLocaleDateString("en-GB", { month: "short" })}
        </span>
      </div>

      <div className="appointment-card-main">
        <div className="appointment-card-heading">
          <h3>{appointment.title}</h3>
          <span className={`appointment-status ${appointment.status.toLowerCase()}`}>
            {appointment.status}
          </span>
        </div>

        <p className="appointment-contact">
          {appointment.enquiry?.name || "Unknown contact"}
          {appointment.enquiry?.company
            ? ` · ${appointment.enquiry.company}`
            : ""}
        </p>

        <div className="appointment-meta">
          <span><Icon name="clock" size={13} /> {formatTime(appointment.time)}</span>
          <span>{appointment.duration} minutes</span>
          <span>{appointment.type}</span>
        </div>

        {appointment.notes && (
          <p className="appointment-notes">{appointment.notes}</p>
        )}

        <div className="appointment-actions">
          {appointment.enquiry && (
            <button
              type="button"
              onClick={() => onSelectEnquiry({
                ...appointment.enquiry,
                id: appointment.enquiry._id,
              })}
            >
              View enquiry
            </button>
          )}

          <button
            type="button"
            onClick={() => openEditForm(appointment)}
          >
            Edit
          </button>

          {appointment.status === "Scheduled" && (
            <>
              <button
                type="button"
                className="complete-action"
                onClick={() => changeStatus(appointment._id, "Completed")}
              >
                Mark completed
              </button>

              <button
                type="button"
                className="cancel-action"
                onClick={() => changeStatus(appointment._id, "Cancelled")}
              >
                Cancel
              </button>
            </>
          )}
        </div>
      </div>
    </article>
  );

  // ==========================================
  // APPOINTMENTS PAGE
  // ==========================================

  return (
    <div className="appointments-page">

      <header className="appointments-header">
        <div>
          <span className="appointments-eyebrow">
            WORKSPACE MANAGEMENT
          </span>

          <h2>Appointments</h2>

          <p>
            Organise client meetings and keep every conversation
            connected to its enquiry.
          </p>
        </div>

        <button
          type="button"
          className="appointment-add-button"
          onClick={openCreateForm}
        >
          <Icon name="plus" size={16} /> New appointment
        </button>
      </header>

      {/* Summary cards */}
      <section className="appointment-summary">
        <article>
          <span>All appointments</span>
          <strong>{appointments.length}</strong>
        </article>

        <article>
          <span>Upcoming</span>
          <strong>{groupedAppointments.upcoming.length}</strong>
        </article>

        <article>
          <span>Past / completed</span>
          <strong>{groupedAppointments.past.length}</strong>
        </article>

        <article>
          <span>Cancelled</span>
          <strong>{groupedAppointments.cancelled.length}</strong>
        </article>
      </section>

      {/* Create and edit form */}
      {showForm && (
        <form className="appointment-form" onSubmit={saveAppointment}>
          <div className="appointment-form-heading">
            <div>
              <span>APPOINTMENT DETAILS</span>
              <h3>{editingId ? "Edit appointment" : "Schedule appointment"}</h3>
            </div>

            <button
              type="button"
              className="appointment-close"
              onClick={() => setShowForm(false)}
            >
              ×
            </button>
          </div>

          <div className="appointment-form-grid">
            <label>
              Related enquiry
              <select
                name="enquiry"
                value={form.enquiry}
                onChange={updateForm}
                required
              >
                <option value="">Select an enquiry</option>
                {enquiries.map((enquiry) => (
                  <option key={enquiry.id} value={enquiry.id}>
                    {enquiry.name} · {enquiry.company}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Appointment title
              <input
                name="title"
                value={form.title}
                onChange={updateForm}
                placeholder="e.g. Initial consultation"
                required
              />
            </label>

            <label>
              Date
              <input
                type="date"
                name="date"
                value={form.date}
                onChange={updateForm}
                required
              />
            </label>

            <label>
              Start time
              <input
                type="time"
                name="time"
                value={form.time}
                onChange={updateForm}
                required
              />
            </label>

            <label>
              Duration
              <select
                name="duration"
                value={form.duration}
                onChange={updateForm}
              >
                <option value="15">15 minutes</option>
                <option value="30">30 minutes</option>
                <option value="45">45 minutes</option>
                <option value="60">1 hour</option>
                <option value="90">1.5 hours</option>
                <option value="120">2 hours</option>
              </select>
            </label>

            <label>
              Meeting type
              <select
                name="type"
                value={form.type}
                onChange={updateForm}
              >
                <option>Video call</option>
                <option>Phone</option>
                <option>In-person</option>
              </select>
            </label>

            <label className="appointment-notes-field">
              Notes
              <textarea
                name="notes"
                value={form.notes}
                onChange={updateForm}
                placeholder="Add an agenda or any useful meeting details..."
                rows="3"
              />
            </label>
          </div>

          {error && <p className="appointment-error">{error}</p>}

          <div className="appointment-form-actions">
            <button
              type="button"
              className="appointment-secondary-button"
              onClick={() => setShowForm(false)}
            >
              Close
            </button>

            <button
              type="submit"
              className="appointment-add-button"
              disabled={saving}
            >
              {saving ? "Saving..." : editingId ? "Save changes" : "Schedule appointment"}
            </button>
          </div>
        </form>
      )}

      {error && !showForm && (
        <div className="appointment-error">
          {error}
          <button type="button" onClick={fetchAppointments}>Retry</button>
        </div>
      )}

      {/* Appointment filters */}
      <section className="appointment-list-panel">
        <div className="appointment-list-header">
          <div>
            <span>YOUR SCHEDULE</span>
            <h3>Appointment list</h3>
          </div>

          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          >
            <option>All</option>
            <option>Upcoming</option>
            <option>Past</option>
            <option>Cancelled</option>
          </select>
        </div>

        {loading ? (
          <div className="appointment-empty">
            Loading appointments...
          </div>
        ) : visibleAppointments.length > 0 ? (
          <div className="appointment-list">
            {visibleAppointments.map(renderAppointment)}
          </div>
        ) : (
          <div className="appointment-empty">
            <span><Icon name="calendar" size={25} /></span>
            <strong>No appointments found</strong>
            <p>
              {filter === "All"
                ? "Schedule your first appointment to see it here."
                : `There are no ${filter.toLowerCase()} appointments.`}
            </p>
          </div>
        )}
      </section>
    </div>
  );
}

// ==========================================
// END APPOINTMENTS VIEW
// ==========================================

export default AppointmentsView;

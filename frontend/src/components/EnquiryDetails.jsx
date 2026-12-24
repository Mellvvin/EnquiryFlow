
import { useEffect, useState } from "react";
import "./EnquiryDetails.css";

// ENQUIRY DETAILS COMPONENT
// Displays enquiry information, activity history,
// notes, status controls, and follow-up management.

function EnquiryDetails({
  enquiry,
  statuses,
  detailsTab,
  setDetailsTab,
  activityLog,
  activityLoading,
  activityError,
  showAllActivities,
  setShowAllActivities,
  onStatusChange,
  onSaveFollowUp,
  onClose,
  onEdit,
}) {
  // ----------------------------------------
  // FOLLOW-UP FORM STATE
  // ----------------------------------------

  const [followUpDate, setFollowUpDate] = useState(
    enquiry.followUpDate
      ? String(enquiry.followUpDate).slice(0, 10)
      : ""
  );

  const [followUpNote, setFollowUpNote] = useState(
    enquiry.followUpNote || ""
  );

  const [followUpSaving, setFollowUpSaving] = useState(false);
  const [followUpError, setFollowUpError] = useState("");
  const [followUpSuccess, setFollowUpSuccess] = useState(false);

  // Keep the form synchronized when another enquiry is opened
  // or when the saved enquiry details are refreshed.
  useEffect(() => {
    setFollowUpDate(
      enquiry.followUpDate
        ? String(enquiry.followUpDate).slice(0, 10)
        : ""
    );

    setFollowUpNote(enquiry.followUpNote || "");
    setFollowUpError("");
    setFollowUpSuccess(false);
  }, [enquiry.id, enquiry.followUpDate, enquiry.followUpNote]);

  // ----------------------------------------
  // ACTIVITY HISTORY
  // ----------------------------------------

  const enquiryActivities = activityLog.filter(
    (entry) =>
      String(entry.enquiry) === String(enquiry.id)
  );

  const visibleActivities = showAllActivities
    ? enquiryActivities
    : enquiryActivities.slice(0, 5);

  // ----------------------------------------
  // SAVE FOLLOW-UP
  // ----------------------------------------

  const handleSaveFollowUp = async (event) => {
    event.preventDefault();

    try {
      setFollowUpSaving(true);
      setFollowUpError("");
      setFollowUpSuccess(false);

      await onSaveFollowUp(
        enquiry.id,
        followUpDate,
        followUpNote
      );

      setFollowUpSuccess(true);
    } catch (error) {
      console.error("Error saving follow-up:", error);
      setFollowUpError(
        error.message || "Could not save the follow-up."
      );
    } finally {
      setFollowUpSaving(false);
    }
  };

  // ----------------------------------------
  // ENQUIRY DETAILS MODAL
  // ----------------------------------------

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="details-modal">
        {/* MODAL HEADER */}
        <div className="modal-header">
          <div>
            <span className="modal-eyebrow">
              ENQUIRY DETAILS
            </span>

            <h2>{enquiry.name}</h2>
            <p>{enquiry.company}</p>
          </div>

          <button
            className="close-button"
            onClick={onClose}
          >
            ×
          </button>
        </div>

        {/* DETAILS NAVIGATION TABS */}
        <div className="details-tabs">
          <button
            type="button"
            className={`details-tab ${
              detailsTab === "Details" ? "active" : ""
            }`}
            onClick={() => setDetailsTab("Details")}
          >
            Details
          </button>

          <button
            type="button"
            className={`details-tab ${
              detailsTab === "Activity" ? "active" : ""
            }`}
            onClick={() => setDetailsTab("Activity")}
          >
            Activity ({enquiryActivities.length})
          </button>

          <button
            type="button"
            className={`details-tab ${
              detailsTab === "Notes" ? "active" : ""
            }`}
            onClick={() => setDetailsTab("Notes")}
          >
            Notes
          </button>
        </div>

        {/* ENQUIRY CONTACT DETAILS */}
        {detailsTab === "Details" && (
          <div className="details-list">
            <div>
              <span>Email</span>
              <strong>{enquiry.email}</strong>
            </div>

            <div>
              <span>Phone</span>
              <strong>
                {enquiry.phone || "Not provided"}
              </strong>
            </div>

            <div>
              <span>Service</span>
              <strong>{enquiry.service}</strong>
            </div>

            <div>
              <span>Source</span>
              <strong>{enquiry.source}</strong>
            </div>

            <div>
              <span>Received</span>
              <strong>{enquiry.date}</strong>
            </div>
          </div>
        )}

        {/* ACTIVITY HISTORY */}
        {detailsTab === "Activity" && (
          <div className="history-section">
            <h3>Activity history</h3>

            {activityLoading ? (
              <p className="history-empty">
                Loading activity history...
              </p>
            ) : activityError ? (
              <p className="history-empty">
                {activityError}
              </p>
            ) : enquiryActivities.length === 0 ? (
              <p className="history-empty">
                No activity recorded yet.
              </p>
            ) : (
              <>
                <div className="history-timeline">
                  {visibleActivities.map((entry) => (
                    <div
                      className="history-entry"
                      key={entry._id}
                    >
                      <span className="history-dot" />

                      <div>
                        <strong>{entry.description}</strong>

                        <small>
                          {new Date(
                            entry.createdAt
                          ).toLocaleString()}
                        </small>
                      </div>
                    </div>
                  ))}
                </div>

                {enquiryActivities.length > 5 && (
                  <button
                    type="button"
                    className="activity-more-button"
                    onClick={() =>
                      setShowAllActivities(
                        (previous) => !previous
                      )
                    }
                  >
                    {showAllActivities
                      ? "Show less"
                      : `View all activity (${enquiryActivities.length})`}
                  </button>
                )}
              </>
            )}
          </div>
        )}

        {/* ENQUIRY NOTES */}
        {detailsTab === "Notes" && (
          <div className="notes-panel">
            <h3>Enquiry notes</h3>

            <p>
              {enquiry.notes ||
                "No notes have been added to this enquiry yet."}
            </p>
          </div>
        )}

        {/* FOLLOW-UP MANAGEMENT */}
        {detailsTab === "Details" && (
          <form
            className="follow-up-section"
            onSubmit={handleSaveFollowUp}
          >
            <div className="follow-up-heading">
              <div>
                <h3>Follow-up</h3>
                <p>Schedule the next action for this enquiry.</p>
              </div>

              <span className="follow-up-icon">↗</span>
            </div>

            <label className="follow-up-field">
              Follow-up date

              <input
                type="date"
                value={followUpDate}
                onChange={(event) => {
                  setFollowUpDate(event.target.value);
                  setFollowUpSuccess(false);
                }}
              />
            </label>

            <label className="follow-up-field">
              Reminder note

              <textarea
                value={followUpNote}
                onChange={(event) => {
                  setFollowUpNote(event.target.value);
                  setFollowUpSuccess(false);
                }}
                rows="3"
                placeholder="What needs to happen next?"
              />
            </label>

            {followUpError && (
              <p className="follow-up-message error">
                {followUpError}
              </p>
            )}

            {followUpSuccess && (
              <p className="follow-up-message success">
                Follow-up saved successfully.
              </p>
            )}

            <div className="follow-up-actions">
              <button
                type="submit"
                className="primary-button"
                disabled={followUpSaving}
              >
                {followUpSaving
                  ? "Saving..."
                  : "Save follow-up"}
              </button>
            </div>
          </form>
        )}

        {/* ENQUIRY STATUS CONTROL */}
        <label className="status-editor">
          Enquiry status

          <select
            value={enquiry.status}
            onChange={(event) =>
              onStatusChange(
                enquiry.id,
                event.target.value
              )
            }
          >
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </label>

        {/* MODAL ACTIONS */}
        <div className="modal-actions">
          <button
            className="secondary-button"
            onClick={onClose}
          >
            Close
          </button>

          <button
            className="primary-button"
            onClick={() => onEdit(enquiry)}
          >
            Edit enquiry
          </button>
        </div>
      </div>
    </div>
  );
}

// END ENQUIRY DETAILS COMPONENT

export default EnquiryDetails;


import "./EnquiryDetails.css";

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
  onClose,
  onEdit,
}) {
  const enquiryActivities = activityLog.filter(
    (entry) =>
      String(entry.enquiry) === String(enquiry.id)
  );

  const visibleActivities = showAllActivities
    ? enquiryActivities
    : enquiryActivities.slice(0, 5);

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

        {detailsTab === "Notes" && (
          <div className="notes-panel">
            <h3>Enquiry notes</h3>

            <p>
              {enquiry.notes ||
                "No notes have been added to this enquiry yet."}
            </p>
          </div>
        )}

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

export default EnquiryDetails;

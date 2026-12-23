
import "./PipelineBoard.css";
import EnquiryCard, {
  EnquiryCardSkeleton,
} from "./EnquiryCard";

// ==========================================
// PIPELINE BOARD COMPONENT
// Displays the sales pipeline columns and
// manages the visual drag-and-drop interface.
// Status updates are handled by App.jsx.
// ==========================================

function PipelineBoard({
  statuses,
  enquiries,
  loading,
  dragOverStatus,
  setDragOverStatus,
  onStatusChange,
  onSelectEnquiry,
}) {
  return (
    <section className="page-placeholder pipeline-page">
      {/* Pipeline heading */}
      <div className="page-intro">
        <div>
          <h2>Your sales pipeline</h2>
          <p>
            Drag enquiries between stages to track their progress.
          </p>
        </div>

        <span className="demo-label">LIVE DEMONSTRATION</span>
      </div>

      {/* Pipeline columns */}
      <div className="pipeline-board">
        {statuses.map((status) => {
          const columnEnquiries = enquiries.filter(
            (item) => item.status === status
          );

          return (
            <div
              className={`pipeline-column ${
                dragOverStatus === status ? "drag-over" : ""
              }`}
              key={status}
              onDragOver={(event) => {
                event.preventDefault();
                setDragOverStatus(status);
              }}
              onDragLeave={(event) => {
                // Ignore drag-leave events moving between children.
                if (!event.currentTarget.contains(event.relatedTarget)) {
                  setDragOverStatus(null);
                }
              }}
              onDrop={(event) => {
                event.preventDefault();

                const enquiryId =
                  event.dataTransfer.getData("text/plain");

                if (enquiryId) {
                  onStatusChange(enquiryId, status);
                }

                setDragOverStatus(null);
              }}
            >
              <h3>
                {status}
                <span>{columnEnquiries.length}</span>
              </h3>

              {/* Loading placeholders or enquiry cards */}
              {loading ? (
                <>
                  <EnquiryCardSkeleton />
                  <EnquiryCardSkeleton />
                </>
              ) : (
                columnEnquiries.map((item) => (
                  <EnquiryCard
                    key={item.id}
                    enquiry={item}
                    onOpen={onSelectEnquiry}
                    onDragEnd={() => setDragOverStatus(null)}
                  />
                ))
              )}

              {/* Show empty message only after loading */}
              {!loading && columnEnquiries.length === 0 && (
                <div className="pipeline-empty">
                  Drop an enquiry here
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Drag-and-drop guidance */}
      <p className="pipeline-hint">
        <span>✦</span>
        Tip: Drag a lead card into another column to update its status.
      </p>
    </section>
  );
}

// ==========================================
// END PIPELINE BOARD COMPONENT
// ==========================================

export default PipelineBoard;


import "./PipelineBoard.css";
import EnquiryCard, { EnquiryCardSkeleton } from "./EnquiryCard";
import Icon from "./Icon";

// ==========================================
// PIPELINE BOARD COMPONENT
// Five-stage drag-and-drop opportunity tracker.
//
// Each column has its own scrollable content area.
// Dragging near a column edge automatically scrolls
// that column to make additional enquiries accessible.
//
// The parent continues to own status mutations.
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

  // ==========================================
  // COLUMN DRAG HANDLER
  // Enables automatic vertical scrolling when
  // a dragged enquiry approaches a column edge.
  // ==========================================

  const handleColumnDragOver = (event, status) => {
    event.preventDefault();

    setDragOverStatus(status);

    const columnContent = event.currentTarget.querySelector(
      ".pipeline-column-content"
    );

    if (!columnContent) return;

    const bounds = columnContent.getBoundingClientRect();
    const pointerY = event.clientY;
    const edgeSize = 65;

    // Calculate how close the pointer is to the top.
    const distanceFromTop = pointerY - bounds.top;

    // Automatically scroll upward near the top edge.
    if (distanceFromTop < edgeSize && columnContent.scrollTop > 0) {
      const scrollSpeed = Math.ceil(
        (edgeSize - distanceFromTop) / 4
      );

      columnContent.scrollTop -= scrollSpeed;
      return;
    }

    // Calculate how close the pointer is to the bottom.
    const distanceFromBottom = bounds.bottom - pointerY;

    const canScrollDown =
      columnContent.scrollTop + columnContent.clientHeight <
      columnContent.scrollHeight - 1;

    // Automatically scroll downward near the bottom edge.
    if (distanceFromBottom < edgeSize && canScrollDown) {
      const scrollSpeed = Math.ceil(
        (edgeSize - distanceFromBottom) / 4
      );

      columnContent.scrollTop += scrollSpeed;
    }
  };

  // ==========================================
  // PIPELINE BOARD RENDER
  // ==========================================

  return (
    <section className="pipeline-page view-enter">

      {/* ==========================================
          PIPELINE INTRODUCTION
      ========================================== */}

      <div className="page-intro pipeline-intro">
        <div>
          <span className="eyebrow">
            <Icon name="pipeline" size={13} />
            OPPORTUNITY TRACKER
          </span>

          <h2>Your sales pipeline</h2>

          <p>
            Move enquiries through each stage as conversations progress.
          </p>
        </div>

        <span className="demo-label">
          <span />
          LIVE DEMONSTRATION
        </span>
      </div>

      {/* ==========================================
          DRAG-AND-DROP PIPELINE COLUMNS
          Each column maintains its own scroll position.
      ========================================== */}

      <div className="pipeline-board">

        {statuses.map((status, index) => {
          const columnEnquiries = enquiries.filter(
            (item) => item.status === status
          );

          const isOver = dragOverStatus === status;

          return (
            <section
              className={`pipeline-column stage-${status.toLowerCase()} ${
                isOver ? "drag-over" : ""
              }`}
              key={status}

              // Handle dragging and automatic column scrolling.
              onDragOver={(event) =>
                handleColumnDragOver(event, status)
              }

              onDragLeave={(event) => {
                if (
                  !event.currentTarget.contains(event.relatedTarget)
                ) {
                  setDragOverStatus(null);
                }
              }}

              // Preserve the existing status-update workflow.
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

              {/* ==========================================
                  FIXED COLUMN HEADING
                  Remains visible while column content scrolls.
              ========================================== */}

              <div className="pipeline-column-heading">
                <div>
                  <span className="stage-index">
                    0{index + 1}
                  </span>

                  <h3>{status}</h3>
                </div>

                <span className="pipeline-count">
                  {columnEnquiries.length}
                </span>
              </div>

              <div className="pipeline-column-rule" />

              {/* ==========================================
                  INDEPENDENT SCROLLABLE CONTENT
                  Cards scroll without moving other columns.
              ========================================== */}

              <div className="pipeline-column-content">

                {loading ? (
                  <>
                    <EnquiryCardSkeleton />
                    <EnquiryCardSkeleton />
                  </>
                ) : columnEnquiries.length ? (

                  columnEnquiries.map((item) => (
                    <EnquiryCard
                      key={item.id}
                      enquiry={item}
                      onOpen={onSelectEnquiry}
                      onDragEnd={() => setDragOverStatus(null)}
                    />
                  ))

                ) : (

                  <div
                    className={`pipeline-empty ${
                      isOver ? "pipeline-empty-active" : ""
                    }`}
                  >
                    <span className="pipeline-empty-icon">
                      <Icon
                        name={isOver ? "plus" : "inboxEmpty"}
                        size={19}
                      />
                    </span>

                    <strong>
                      {isOver
                        ? "Release to move here"
                        : "No enquiries yet"}
                    </strong>

                    <p>
                      {isOver
                        ? `Move this enquiry into ${status}.`
                        : "Drag an enquiry card into this stage when it is ready."}
                    </p>
                  </div>

                )}

              </div>
            </section>
          );
        })}

      </div>

      {/* ==========================================
          PIPELINE HELPER MESSAGE
      ========================================== */}

      <div className="pipeline-hint">
        <Icon name="sparkles" size={16} />

        <span>
          <strong>Quick tip</strong>
          Drag any enquiry card into another stage to update its
          status. Scroll within a column to explore more enquiries.
          Changes are saved to your workspace.
        </span>
      </div>

    </section>
  );
}

// ==========================================
// END PIPELINE BOARD COMPONENT
// ==========================================

export default PipelineBoard;

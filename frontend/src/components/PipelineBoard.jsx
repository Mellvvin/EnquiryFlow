import "./PipelineBoard.css";
import EnquiryCard, { EnquiryCardSkeleton } from "./EnquiryCard";
import Icon from "./Icon";

// ==========================================
// PIPELINE BOARD COMPONENT
// Five-stage drag-and-drop sales pipeline.
// The parent owns the actual status mutation.
// ==========================================

function PipelineBoard({
  statuses, enquiries, loading, dragOverStatus, setDragOverStatus,
  onStatusChange, onSelectEnquiry,
}) {
  return (
    <section className="pipeline-page view-enter">
      {/* Pipeline heading */}
      <div className="page-intro pipeline-intro">
        <div><span className="eyebrow"><Icon name="pipeline" size={13} /> OPPORTUNITY TRACKER</span><h2>Your sales pipeline</h2><p>Move enquiries through each stage as conversations progress.</p></div>
        <span className="demo-label"><span /> LIVE DEMONSTRATION</span>
      </div>

      {/* Drag and drop columns */}
      <div className="pipeline-board">
        {statuses.map((status, index) => {
          const columnEnquiries = enquiries.filter((item) => item.status === status);
          const isOver = dragOverStatus === status;

          return (
            <section
              className={`pipeline-column stage-${status.toLowerCase()} ${isOver ? "drag-over" : ""}`}
              key={status}
              onDragOver={(event) => { event.preventDefault(); setDragOverStatus(status); }}
              onDragLeave={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) setDragOverStatus(null);
              }}
              onDrop={(event) => {
                event.preventDefault();
                const enquiryId = event.dataTransfer.getData("text/plain");
                if (enquiryId) onStatusChange(enquiryId, status);
                setDragOverStatus(null);
              }}
            >
              <div className="pipeline-column-heading">
                <div><span className="stage-index">0{index + 1}</span><h3>{status}</h3></div>
                <span className="pipeline-count">{columnEnquiries.length}</span>
              </div>
              <div className="pipeline-column-rule" />

              {loading ? (
                <><EnquiryCardSkeleton /><EnquiryCardSkeleton /></>
              ) : columnEnquiries.length ? (
                columnEnquiries.map((item) => (
                  <EnquiryCard key={item.id} enquiry={item} onOpen={onSelectEnquiry} onDragEnd={() => setDragOverStatus(null)} />
                ))
              ) : (
                <div className={`pipeline-empty ${isOver ? "pipeline-empty-active" : ""}`}>
                  <span className="pipeline-empty-icon"><Icon name={isOver ? "plus" : "inboxEmpty"} size={19} /></span>
                  <strong>{isOver ? "Release to move here" : "No enquiries yet"}</strong>
                  <p>{isOver ? `Move this enquiry into ${status}.` : "Drag an enquiry card into this stage when it is ready."}</p>
                </div>
              )}
            </section>
          );
        })}
      </div>

      {/* Helpful drag-and-drop note */}
      <div className="pipeline-hint"><Icon name="sparkles" size={16} /><span><strong>Quick tip</strong> Drag any enquiry card into another stage to update its status. Changes are saved to your workspace.</span></div>
    </section>
  );
}

// ==========================================
// END PIPELINE BOARD COMPONENT
// ==========================================

export default PipelineBoard;

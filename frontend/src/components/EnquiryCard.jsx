import "./EnquiryCard.css";

function EnquiryCard({ enquiry, onOpen, onDragEnd }) {
  return (
    <div
      className="pipeline-lead-card"
      draggable
      onDragStart={(event) => {
        event.dataTransfer.setData(
          "text/plain",
          String(enquiry.id)
        );

        event.dataTransfer.effectAllowed = "move";
      }}
      onDragEnd={onDragEnd}
      onClick={() => onOpen(enquiry)}
    >
      <div className="pipeline-card-top">
        <div className="contact-avatar">
          {enquiry.initials}
        </div>

        <span className="drag-indicator">⠿</span>
      </div>

      <strong>{enquiry.name}</strong>

      <small>{enquiry.company}</small>

      <span>{enquiry.service}</span>

      <div className="pipeline-card-footer">
        <span>View details</span>
        <span>↗</span>
      </div>
    </div>
  );
}

export function EnquiryCardSkeleton() {
  return (
    <div className="pipeline-lead-card skeleton-card">
      <div className="pipeline-card-top">
        <div className="skeleton-avatar skeleton-shimmer" />

        <div className="skeleton-drag skeleton-shimmer" />
      </div>

      <div className="skeleton-line skeleton-name skeleton-shimmer" />

      <div className="skeleton-line skeleton-company skeleton-shimmer" />

      <div className="skeleton-line skeleton-service skeleton-shimmer" />

      <div className="pipeline-card-footer">
        <div className="skeleton-line skeleton-footer skeleton-shimmer" />
      </div>
    </div>
  );
}

export default EnquiryCard;
import "./EnquiryCard.css";
import Icon from "./Icon";

// ==========================================
// ENQUIRY CARD COMPONENT
// Draggable lead card used by each pipeline
// stage. Selecting it opens enquiry details.
// ==========================================

function EnquiryCard({ enquiry, onOpen, onDragEnd }) {
  return (
    <article
      className="pipeline-lead-card"
      draggable
      onDragStart={(event) => {
        event.dataTransfer.setData("text/plain", String(enquiry.id));
        event.dataTransfer.effectAllowed = "move";
        event.currentTarget.classList.add("card-dragging");
      }}
      onDragEnd={(event) => {
        event.currentTarget.classList.remove("card-dragging");
        onDragEnd?.();
      }}
      onClick={() => onOpen(enquiry)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onOpen(enquiry);
        }
      }}
      role="button"
      tabIndex={0}
      aria-label={`Open enquiry for ${enquiry.name}`}
    >
      <div className="pipeline-card-top">
        <div className="contact-avatar">{enquiry.initials}</div>
        <span className="drag-indicator" title="Drag to change stage"><Icon name="grip" size={18} /></span>
      </div>
      <strong>{enquiry.name}</strong>
      <small>{enquiry.company}</small>
      <span className="pipeline-card-service">{enquiry.service}</span>
      <div className="pipeline-card-footer"><span>View details</span><Icon name="arrow" size={14} /></div>
    </article>
  );
}

// ==========================================
// ENQUIRY CARD SKELETON
// Loading placeholder that mirrors the card.
// ==========================================

export function EnquiryCardSkeleton() {
  return (
    <div className="pipeline-lead-card skeleton-card" aria-hidden="true">
      <div className="pipeline-card-top"><div className="skeleton-avatar skeleton-shimmer" /><div className="skeleton-drag skeleton-shimmer" /></div>
      <div className="skeleton-line skeleton-name skeleton-shimmer" />
      <div className="skeleton-line skeleton-company skeleton-shimmer" />
      <div className="skeleton-line skeleton-service skeleton-shimmer" />
      <div className="pipeline-card-footer"><div className="skeleton-line skeleton-footer skeleton-shimmer" /></div>
    </div>
  );
}

// ==========================================
// END ENQUIRY CARD COMPONENT
// ==========================================

export default EnquiryCard;

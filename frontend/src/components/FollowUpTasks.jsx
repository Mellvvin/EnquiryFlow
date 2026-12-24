
import "./FollowUpTasks.css";
import Icon from "./Icon";

// ==========================================
// FOLLOW-UP TASKS COMPONENT
// Displays all scheduled follow-ups grouped
// by overdue, due today and upcoming dates.
// ==========================================

function FollowUpTasks({ enquiries, onSelectEnquiry }) {
  // ==========================================
  // DATE HELPERS
  // Use local calendar dates to prevent
  // timezone shifts when reading MongoDB dates.
  // ==========================================

  const getDateParts = (value) => {
    if (!value) return null;

    if (typeof value === "string") {
      const match = value.match(/^(\d{4})-(\d{2})-(\d{2})/);

      if (match) {
        return {
          year: Number(match[1]),
          month: Number(match[2]),
          day: Number(match[3]),
        };
      }
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return null;

    return {
      year: date.getFullYear(),
      month: date.getMonth() + 1,
      day: date.getDate(),
    };
  };

  const getDateKey = (parts) =>
    Date.UTC(parts.year, parts.month - 1, parts.day) /
    (24 * 60 * 60 * 1000);

  const formatDate = (parts) => {
    const date = new Date(parts.year, parts.month - 1, parts.day);

    return date.toLocaleDateString("en-GB", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // ==========================================
  // PREPARE FOLLOW-UP RECORDS
  // Converted enquiries are excluded because
  // they no longer need active follow-up.
  // ==========================================

  const now = new Date();

  const todayKey = getDateKey({
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    day: now.getDate(),
  });

  const followUps = (enquiries || [])
    .filter(
      (enquiry) =>
        enquiry.followUpDate &&
        enquiry.status !== "Converted"
    )
    .map((enquiry) => {
      const dateParts = getDateParts(enquiry.followUpDate);

      if (!dateParts) return null;

      const daysFromToday = getDateKey(dateParts) - todayKey;

      let category = "upcoming";

      if (daysFromToday < 0) {
        category = "overdue";
      } else if (daysFromToday === 0) {
        category = "today";
      }

      return {
        ...enquiry,
        dateParts,
        daysFromToday,
        category,
      };
    })
    .filter(Boolean)
    .sort(
      (a, b) =>
        getDateKey(a.dateParts) - getDateKey(b.dateParts)
    );

  // ==========================================
  // GROUP FOLLOW-UPS
  // ==========================================

  const overdueTasks = followUps.filter(
    (item) => item.category === "overdue"
  );

  const todayTasks = followUps.filter(
    (item) => item.category === "today"
  );

  const upcomingTasks = followUps.filter(
    (item) => item.category === "upcoming"
  );

  // ==========================================
  // TASK CARD
  // Opens the existing enquiry details modal.
  // ==========================================

  const renderTask = (item) => (
    <button
      type="button"
      className="follow-up-task"
      key={item._id || item.id}
      onClick={() => onSelectEnquiry(item)}
    >
      <div className="follow-up-task-main">
        <div className="follow-up-task-avatar">
          {item.initials ||
            item.name
              ?.split(/\s+/)
              .map((part) => part[0])
              .join("")
              .slice(0, 2)
              .toUpperCase()}
        </div>

        <div className="follow-up-task-copy">
          <strong>{item.name}</strong>
          <span>{item.company}</span>
          <p>
            {item.followUpNote?.trim() ||
              `${item.service} enquiry`}
          </p>
        </div>
      </div>

      <div className="follow-up-task-meta">
        <span className={`follow-up-status ${item.status.toLowerCase()}`}>
          {item.status}
        </span>

        <span className="follow-up-task-date">
          <Icon name="calendar" size={13} />
          {formatDate(item.dateParts)}
        </span>

        <Icon name="arrow" size={15} />
      </div>
    </button>
  );

  // ==========================================
  // TASK SECTION
  // Reusable section for each date category.
  // ==========================================

  const renderSection = ({
    title,
    description,
    tasks,
    category,
    icon,
    emptyMessage,
  }) => (
    <section className={`follow-up-section ${category}`}>
      <div className="follow-up-section-header">
        <div className="follow-up-section-heading">
          <span className="follow-up-section-icon">
            <Icon name={icon} size={17} />
          </span>

          <div>
            <h3>{title}</h3>
            <p>{description}</p>
          </div>
        </div>

        <span className="follow-up-section-count">
          {tasks.length}
        </span>
      </div>

      {tasks.length > 0 ? (
        <div className="follow-up-task-list">
          {tasks.map(renderTask)}
        </div>
      ) : (
        <div className="follow-up-section-empty">
          <Icon name="check" size={15} />
          {emptyMessage}
        </div>
      )}
    </section>
  );

  return (
    <div className="follow-up-page">
      {/* Page heading */}
      <header className="follow-up-page-header">
        <div>
          <span className="follow-up-eyebrow">
            WORKSPACE MANAGEMENT
          </span>

          <h2>Follow-up tasks</h2>

          <p>
            Keep track of scheduled conversations and make sure
            every enquiry gets the attention it needs.
          </p>
        </div>
      </header>

      {/* Summary cards */}
      <section className="follow-up-summary">
        <article className="follow-up-summary-card summary-total">
          <span className="summary-icon">
            <Icon name="calendar" size={19} />
          </span>

          <div>
            <strong>{followUps.length}</strong>
            <span>Total pending</span>
          </div>
        </article>

        <article className="follow-up-summary-card summary-overdue">
          <span className="summary-icon">
            <Icon name="alert" size={19} />
          </span>

          <div>
            <strong>{overdueTasks.length}</strong>
            <span>Overdue</span>
          </div>
        </article>

        <article className="follow-up-summary-card summary-today">
          <span className="summary-icon">
            <Icon name="clock" size={19} />
          </span>

          <div>
            <strong>{todayTasks.length}</strong>
            <span>Due today</span>
          </div>
        </article>

        <article className="follow-up-summary-card summary-upcoming">
          <span className="summary-icon">
            <Icon name="check" size={19} />
          </span>

          <div>
            <strong>{upcomingTasks.length}</strong>
            <span>Upcoming</span>
          </div>
        </article>
      </section>

      {/* Follow-up task groups */}
      {followUps.length > 0 ? (
        <div className="follow-up-groups">
          {renderSection({
            title: "Overdue",
            description: "These follow-ups need attention.",
            tasks: overdueTasks,
            category: "overdue",
            icon: "alert",
            emptyMessage: "No overdue follow-ups.",
          })}

          {renderSection({
            title: "Due today",
            description: "Follow-ups scheduled for today.",
            tasks: todayTasks,
            category: "today",
            icon: "clock",
            emptyMessage: "Nothing scheduled for today.",
          })}

          {renderSection({
            title: "Upcoming",
            description: "Conversations scheduled for future dates.",
            tasks: upcomingTasks,
            category: "upcoming",
            icon: "calendar",
            emptyMessage: "No upcoming follow-ups.",
          })}
        </div>
      ) : (
        <div className="follow-up-empty-state">
          <span>
            <Icon name="calendar" size={27} />
          </span>

          <h3>No scheduled follow-ups yet</h3>

          <p>
            When you schedule a follow-up from an enquiry's details,
            it will appear here automatically.
          </p>
        </div>
      )}
    </div>
  );
}

// ==========================================
// END FOLLOW-UP TASKS COMPONENT
// ==========================================

export default FollowUpTasks;

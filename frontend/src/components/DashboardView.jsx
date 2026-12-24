
import "./DashboardView.css";
import EnquiryTable from "./EnquiryTable";
import Icon from "./Icon";

// ==========================================
// DASHBOARD VIEW COMPONENT
// Displays the KPI overview, pipeline health,
// follow-up activity and recent enquiries.
// ==========================================

function DashboardView({
  totalEnquiries,
  newEnquiries,
  converted,
  countStatus,
  enquiries,
  onAddEnquiry,
  onNavigate,
  onSelectEnquiry,
}) {
  const pipelineStages = ["New", "Contacted", "Qualified", "Proposal", "Converted"];

  // ==========================================
  // FOLLOW-UP DATE HELPERS
  // Parse date-only values as local calendar
  // dates to avoid timezone-related date shifts.
  // ==========================================

  const getLocalDateParts = (value) => {
    if (!value) return null;

    // Date input values and MongoDB ISO strings
    // both begin with the intended calendar date.
    if (typeof value === "string") {
      const dateMatch = value.match(/^(\d{4})-(\d{2})-(\d{2})/);

      if (dateMatch) {
        return {
          year: Number(dateMatch[1]),
          month: Number(dateMatch[2]),
          day: Number(dateMatch[3]),
        };
      }
    }

    const parsedDate = new Date(value);

    if (Number.isNaN(parsedDate.getTime())) return null;

    return {
      year: parsedDate.getFullYear(),
      month: parsedDate.getMonth() + 1,
      day: parsedDate.getDate(),
    };
  };

  const formatFollowUpDate = (dateParts) => {
    const date = new Date(
      dateParts.year,
      dateParts.month - 1,
      dateParts.day
    );

    return date.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // ==========================================
  // FOLLOW-UP SUMMARY
  // Group active enquiries into overdue,
  // due today and upcoming follow-ups.
  // ==========================================

  const today = new Date();

  const todayKey =
    Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) /
    (24 * 60 * 60 * 1000);

  const followUpItems = (enquiries || [])
    .filter((enquiry) => enquiry.status !== "Converted")
    .map((enquiry) => {
      const dateParts = getLocalDateParts(enquiry.followUpDate);

      if (!dateParts) return null;

      const followUpKey =
        Date.UTC(
          dateParts.year,
          dateParts.month - 1,
          dateParts.day
        ) /
        (24 * 60 * 60 * 1000);

      const daysFromToday = followUpKey - todayKey;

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
    .sort((a, b) => {
      // Overdue tasks first, then today's tasks,
      // followed by upcoming tasks in date order.
      return (
        a.dateParts.year - b.dateParts.year ||
        a.dateParts.month - b.dateParts.month ||
        a.dateParts.day - b.dateParts.day
      );
    });

  const pendingFollowUps = followUpItems.length;
  const visibleFollowUps = [
    ...followUpItems.filter((item) => item.category === "overdue"),
    ...followUpItems.filter((item) => item.category === "today"),
    ...followUpItems.filter((item) => item.category === "upcoming"),
  ].slice(0, 4);

  // ==========================================
  // FOLLOW-UP LABELS
  // Provide a clear date label for each task.
  // ==========================================

  const getFollowUpLabel = (item) => {
    if (item.category === "overdue") {
      return `Overdue · ${formatFollowUpDate(item.dateParts)}`;
    }

    if (item.category === "today") {
      return "Due today";
    }

    return `Upcoming · ${formatFollowUpDate(item.dateParts)}`;
  };

  return (
    <div className="dashboard-view">
      {/* Welcome banner and primary action */}
      <section className="welcome-section">
        <div className="welcome-copy">
          <span className="eyebrow">
            <Icon name="sparkles" size={13} /> YOUR WORKSPACE AT A GLANCE
          </span>
          <h2>Good morning, Alex <span>✦</span></h2>
          <p>Here’s what’s happening with your enquiries today.</p>
        </div>

        <button className="primary-button" onClick={onAddEnquiry}>
          <Icon name="plus" size={17} /> Add enquiry
        </button>
      </section>

      {/* KPI cards */}
      <section className="metrics-grid">
        <article className="metric-card metric-blue">
          <div className="metric-top">
            <span>Total enquiries</span>
            <i><Icon name="inbox" size={19} /></i>
          </div>
          <div className="metric-value">{totalEnquiries}</div>
          <div className="metric-bottom">
            <span className="metric-indicator blue-indicator" />
            All recorded enquiries
          </div>
        </article>

        <article className="metric-card metric-violet">
          <div className="metric-top">
            <span>New enquiries</span>
            <i><Icon name="sparkles" size={19} /></i>
          </div>
          <div className="metric-value">{newEnquiries}</div>
          <div className="metric-bottom">
            <span className="metric-indicator violet-indicator" />
            Awaiting first contact
          </div>
        </article>

        <article className="metric-card metric-amber">
          <div className="metric-top">
            <span>Pending follow-ups</span>
            <i><Icon name="clock" size={19} /></i>
          </div>
          <div className="metric-value">{pendingFollowUps}</div>
          <div className="metric-bottom">
            <span className="metric-indicator amber-indicator" />
            Needs attention
          </div>
        </article>

        <article className="metric-card metric-green">
          <div className="metric-top">
            <span>Converted clients</span>
            <i><Icon name="users" size={19} /></i>
          </div>
          <div className="metric-value">{converted}</div>
          <div className="metric-bottom">
            <span className="metric-indicator green-indicator" />
            Successful conversions
          </div>
        </article>
      </section>

      {/* Pipeline summary and follow-up activity */}
      <section className="dashboard-grid">
        <article className="panel pipeline-panel">
          <div className="panel-header">
            <div>
              <span className="panel-kicker">PERFORMANCE</span>
              <h3>Enquiry pipeline</h3>
              <p>Track opportunities as they move through your sales process.</p>
            </div>

            <button
              className="text-button"
              onClick={() => onNavigate("Lead Pipeline")}
            >
              View pipeline <Icon name="arrow" size={14} />
            </button>
          </div>

          <div className="pipeline-list">
            {pipelineStages.map((status) => (
              <div className="pipeline-row" key={status}>
                <div className="pipeline-info">
                  <span className={`pipeline-dot dot-${status.toLowerCase()}`} />
                  <span>{status}</span>
                </div>

                <div className="pipeline-row-value">
                  <strong>{countStatus(status)}</strong>
                  <div className="pipeline-mini-track">
                    <span
                      style={{
                        width: `${
                          totalEnquiries
                            ? Math.max(
                                5,
                                (countStatus(status) / totalEnquiries) * 100
                              )
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </article>

        {/* ==========================================
            REAL FOLLOW-UP ACTIVITY
            Clicking a task opens its enquiry details.
        ========================================== */}
        <article className="panel activity-panel">
          <div className="panel-header">
            <div>
              <span className="panel-kicker">STAY ON TOP OF IT</span>
              <h3>Follow-up activity</h3>
              <p>Tasks that need your attention.</p>
            </div>

            <span className="attention-count">
              <i /> {pendingFollowUps} pending
            </span>
          </div>

          {visibleFollowUps.length > 0 ? (
            <div className="activity-list">
              {visibleFollowUps.map((item) => (
                <button
                  className="activity-item activity-task"
                  key={item._id || item.id}
                  onClick={() => onSelectEnquiry(item)}
                  type="button"
                >
                  <div className={`activity-icon ${item.category === "overdue" ? "overdue" : "upcoming"}`}>
                    <Icon
                      name={item.category === "overdue" ? "alert" : "clock"}
                      size={17}
                    />
                  </div>

                  <div className="activity-copy">
                    <strong>{item.name}</strong>
                    <small>
                      {item.followUpNote?.trim() ||
                        `${item.company} · ${item.service}`}
                    </small>
                    <span
                      className={`activity-time ${
                        item.category === "overdue" ? "overdue-time" : ""
                      }`}
                    >
                      {getFollowUpLabel(item)}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="dashboard-empty follow-up-empty">
              <span><Icon name="check" size={23} /></span>
              <strong>No pending follow-ups</strong>
              <p>Follow-ups you schedule will appear here.</p>
            </div>
          )}

          <button
            className="text-button activity-link"
            onClick={() => onNavigate("Follow-up Tasks")}
          >
            View all tasks <Icon name="arrow" size={14} />
          </button>
        </article>
      </section>

      {/* Latest enquiries */}
      <section className="panel enquiries-panel">
        <div className="panel-header">
          <div>
            <span className="panel-kicker">LATEST RECORDS</span>
            <h3>Recent enquiries</h3>
            <p>Your newest potential customers, all in one place.</p>
          </div>

          <button
            className="text-button"
            onClick={() => onNavigate("Enquiries")}
          >
            View all enquiries <Icon name="arrow" size={14} />
          </button>
        </div>

        {enquiries.length ? (
          <EnquiryTable
            enquiries={enquiries.slice(0, 4)}
            onSelect={onSelectEnquiry}
          />
        ) : (
          <div className="dashboard-empty">
            <span><Icon name="inboxEmpty" size={23} /></span>
            <strong>Your enquiry list is ready</strong>
            <p>Add your first enquiry to see it appear here.</p>
          </div>
        )}
      </section>
    </div>
  );
}

// ==========================================
// END DASHBOARD VIEW COMPONENT
// ==========================================

export default DashboardView;

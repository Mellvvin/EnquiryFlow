
import "./DashboardView.css";
import EnquiryTable from "./EnquiryTable";

// ==========================================
// DASHBOARD VIEW COMPONENT
// Displays the dashboard metrics, pipeline
// summary, follow-up activity and recent
// enquiries.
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
  return (
    <>
      {/* Dashboard welcome section */}
      <section className="welcome-section">
        <div>
          <h2>Good morning, Alex 👋</h2>
          <p>Here's what's happening with your enquiries today.</p>
        </div>

        <button className="primary-button" onClick={onAddEnquiry}>
          + Add enquiry
        </button>
      </section>

      {/* Dashboard metric cards */}
      <section className="metrics-grid">
        <div className="metric-card">
          <div className="metric-heading">
            Total enquiries <span>✉</span>
          </div>
          <div className="metric-value">{totalEnquiries}</div>
          <div className="metric-note">All recorded enquiries</div>
        </div>

        <div className="metric-card">
          <div className="metric-heading">
            New enquiries <span>✦</span>
          </div>
          <div className="metric-value">{newEnquiries}</div>
          <div className="metric-note">Awaiting first contact</div>
        </div>

        <div className="metric-card">
          <div className="metric-heading">
            Pending follow-ups <span>◷</span>
          </div>
          <div className="metric-value">7</div>
          <div className="metric-note warning">Needs attention</div>
        </div>

        <div className="metric-card">
          <div className="metric-heading">
            Converted clients <span>✓</span>
          </div>
          <div className="metric-value">{converted}</div>
          <div className="metric-note positive">
            Successful conversions
          </div>
        </div>
      </section>

      {/* Pipeline summary and follow-up activity */}
      <section className="dashboard-grid">
        <div className="panel pipeline-panel">
          <div className="panel-header">
            <div>
              <h3>Enquiry pipeline</h3>
              <p>Track enquiries through your sales process.</p>
            </div>

            <button
              className="text-button"
              onClick={() => onNavigate("Lead Pipeline")}
            >
              View pipeline →
            </button>
          </div>

          <div className="pipeline-list">
            {[
              "New",
              "Contacted",
              "Qualified",
              "Proposal",
              "Converted",
            ].map((status) => (
              <div className="pipeline-row" key={status}>
                <div className="pipeline-info">
                  <span
                    className={`pipeline-dot dot-${status.toLowerCase()}`}
                  />
                  <span>{status}</span>
                </div>

                <strong>{countStatus(status)}</strong>
              </div>
            ))}
          </div>
        </div>

        <div className="panel activity-panel">
          <div className="panel-header">
            <div>
              <h3>Follow-up activity</h3>
              <p>Tasks requiring attention.</p>
            </div>

            <span className="attention-count">7 pending</span>
          </div>

          <div className="activity-item">
            <div className="activity-icon overdue">!</div>

            <div>
              <strong>Follow up with Sarah Mwangi</strong>
              <small>Initial consultation enquiry</small>
              <span className="activity-time">Overdue · 2 hours</span>
            </div>
          </div>

          <div className="activity-item">
            <div className="activity-icon upcoming">◷</div>

            <div>
              <strong>Contact David Kamau</strong>
              <small>Discuss consultation requirements</small>
              <span className="activity-time">Due today · 2:00 PM</span>
            </div>
          </div>

          <button
            className="text-button"
            onClick={() => onNavigate("Follow-up Tasks")}
          >
            View all tasks →
          </button>
        </div>
      </section>

      {/* Recent enquiries table */}
      <section className="panel enquiries-panel">
        <div className="panel-header">
          <div>
            <h3>Recent enquiries</h3>
            <p>Keep track of your latest potential customers.</p>
          </div>

          <button
            className="text-button"
            onClick={() => onNavigate("Enquiries")}
          >
            View all enquiries →
          </button>
        </div>

        <EnquiryTable
          enquiries={enquiries.slice(0, 4)}
          onSelect={onSelectEnquiry}
        />
      </section>
    </>
  );
}

// ==========================================
// END DASHBOARD VIEW COMPONENT
// ==========================================

export default DashboardView;

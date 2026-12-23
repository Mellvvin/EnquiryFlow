
import "./AppSidebar.css";

// ==========================================
// APP SIDEBAR COMPONENT
// Displays workspace branding, navigation,
// enquiry count and the demo user profile.
// ==========================================

function AppSidebar({ activeView, enquiryCount, onNavigate }) {
  const navigationItems = [
    ["Dashboard", "▦"],
    ["Enquiries", "✉"],
    ["Lead Pipeline", "◫"],
    ["Follow-up Tasks", "✓"],
    ["Appointments", "▣"],
    ["Proposals", "▤"],
  ];

  return (
    <aside className="sidebar">
      {/* Workspace branding */}
      <div className="brand">
        <div className="brand-icon">E</div>
        <span>EnquiryFlow</span>
      </div>

      {/* Main navigation */}
      <div className="workspace-label">WORKSPACE</div>

      <nav className="navigation">
        {navigationItems.map(([label, symbol]) => (
          <button
            key={label}
            className={`nav-link ${
              activeView === label ? "active" : ""
            }`}
            onClick={() => onNavigate(label)}
          >
            <span>{symbol}</span>
            {label}

            {label === "Enquiries" && (
              <span className="nav-count">{enquiryCount}</span>
            )}
          </button>
        ))}
      </nav>

      {/* Settings and demo profile */}
      <div className="sidebar-bottom">
        <div className="workspace-label">SETTINGS</div>

        <button
          className={`nav-link ${
            activeView === "Settings" ? "active" : ""
          }`}
          onClick={() => onNavigate("Settings")}
        >
          <span>⚙</span>
          Settings
        </button>

        <div className="profile">
          <div className="profile-avatar">AM</div>

          <div>
            <strong>Alex Morgan</strong>
            <small>Administrator</small>
          </div>
        </div>
      </div>
    </aside>
  );
}

// ==========================================
// END APP SIDEBAR COMPONENT
// ==========================================

export default AppSidebar;

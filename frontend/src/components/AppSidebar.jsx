import "./AppSidebar.css";
import Icon from "./Icon";

// ==========================================
// APP SIDEBAR COMPONENT
// Responsive workspace navigation. On
// compact screens it becomes an off-canvas
// drawer controlled by the application shell.
// ==========================================

function AppSidebar({
  activeView,
  enquiryCount,
  onNavigate,
  isMobileOpen,
}) {
  const navigationItems = [
    ["Dashboard", "dashboard"],
    ["Enquiries", "inbox"],
    ["Lead Pipeline", "pipeline"],
    ["Follow-up Tasks", "check"],
    ["Appointments", "calendar"],
    ["Proposals", "file"],
  ];

  return (
    <aside className={`sidebar ${isMobileOpen ? "sidebar-open" : ""}`}>
      {/* Brand identity */}
      <div className="brand">
        <div className="brand-icon"><span>E</span></div>
        <div className="brand-copy">
          <strong>EnquiryFlow</strong>
          <small>WORKSPACE</small>
        </div>
      </div>

      {/* Primary navigation */}
      <div className="workspace-label">WORKSPACE</div>
      <nav className="navigation" aria-label="Main navigation">
        {navigationItems.map(([label, icon]) => (
          <button
            type="button"
            key={label}
            title={label}
            aria-current={activeView === label ? "page" : undefined}
            className={`nav-link ${activeView === label ? "active" : ""}`}
            onClick={() => onNavigate(label)}
          >
            <span className="nav-icon"><Icon name={icon} size={19} /></span>
            <span className="nav-label">{label}</span>
            {label === "Enquiries" && <span className="nav-count">{enquiryCount}</span>}
          </button>
        ))}
      </nav>

      {/* Secondary navigation and demo profile */}
      <div className="sidebar-bottom">
        <div className="workspace-label">PREFERENCES</div>
        <button
          type="button"
          title="Settings"
          className={`nav-link ${activeView === "Settings" ? "active" : ""}`}
          onClick={() => onNavigate("Settings")}
        >
          <span className="nav-icon"><Icon name="settings" size={19} /></span>
          <span className="nav-label">Settings</span>
        </button>

        <div className="profile">
          <div className="profile-avatar">AM</div>
          <div className="profile-copy">
            <strong>Alex Morgan</strong>
            <small>Workspace admin</small>
          </div>
          <span className="profile-presence" title="Demo profile" />
        </div>
      </div>
    </aside>
  );
}

// ==========================================
// END APP SIDEBAR COMPONENT
// ==========================================

export default AppSidebar;

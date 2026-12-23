
import "./AppHeader.css";

// ==========================================
// APP HEADER COMPONENT
// Displays the current workspace location,
// page heading and demonstration label.
// ==========================================

function AppHeader({ activeView }) {
  return (
    <header className="topbar">
      <div>
        <div className="breadcrumb">
          Workspace / {activeView}
        </div>

        <h1>{activeView}</h1>
      </div>

      <div className="topbar-actions">
        <span className="demo-label">DEMO WORKSPACE</span>
        <div className="top-avatar">AM</div>
      </div>
    </header>
  );
}

// ==========================================
// END APP HEADER COMPONENT
// ==========================================

export default AppHeader;

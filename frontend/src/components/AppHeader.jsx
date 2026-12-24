import "./AppHeader.css";
import Icon from "./Icon";

// ==========================================
// APP HEADER COMPONENT
// Provides page context, mobile navigation
// control and the demo workspace identity.
// ==========================================

function AppHeader({ activeView, onMenuClick }) {
  return (
    <header className="topbar">
      <div className="topbar-heading">
        <button
          type="button"
          className="mobile-menu-button"
          onClick={onMenuClick}
          aria-label="Open navigation"
        >
          <Icon name="menu" size={21} />
        </button>
        <div>
          <div className="breadcrumb"><span>Workspace</span><Icon name="chevron" size={12} />{activeView}</div>
          <h1>{activeView}</h1>
        </div>
      </div>

      <div className="topbar-actions">
        <span className="demo-label"><span /> DEMO WORKSPACE</span>
        <button type="button" className="top-icon-button" aria-label="Notifications" title="Notifications are part of the demo">
          <Icon name="bell" size={18} />
          <i />
        </button>
        <div className="top-avatar">AM</div>
      </div>
    </header>
  );
}

// ==========================================
// END APP HEADER COMPONENT
// ==========================================

export default AppHeader;

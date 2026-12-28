
import "./AppHeader.css";
import Icon from "./Icon";

// ==========================================
// APP HEADER COMPONENT
// Provides page context, mobile navigation,
// theme switching and workspace identity.
// ==========================================

function AppHeader({
  activeView,
  onMenuClick,
  theme,
  onToggleTheme,
}) {
  const isDark = theme === "dark";

  return (
    <header className="topbar">
      {/* Current page and mobile navigation */}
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
          <div className="breadcrumb">
            <span>Workspace</span>
            <Icon name="chevron" size={12} />
            {activeView}
          </div>

          <h1>{activeView}</h1>
        </div>
      </div>

      {/* Workspace actions */}
      <div className="topbar-actions">
        <span className="demo-label">
          <span />
          DEMO WORKSPACE
        </span>

        {/* Persistent light / dark theme control */}
        <button
          type="button"
          className="theme-toggle-button"
          onClick={onToggleTheme}
          aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
          aria-pressed={isDark}
          title={`Switch to ${isDark ? "light" : "dark"} mode`}
        >
          <span className="theme-toggle-symbol" aria-hidden="true">
            {isDark ? "☀" : "☾"}
          </span>
          <span className="theme-toggle-label">
            {isDark ? "Light" : "Dark"}
          </span>
        </button>

        <button
          type="button"
          className="top-icon-button"
          aria-label="Notifications"
          title="Notifications are part of the demo"
        >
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

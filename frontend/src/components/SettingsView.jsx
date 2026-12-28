
import { useState } from "react";
import "./SettingsView.css";

// ==========================================
// SETTINGS DEFAULTS
// Used when the workspace has not been
// configured or when the user resets settings.
// ==========================================

const DEFAULT_WORKSPACE_SETTINGS = {
  businessName: "EnquiryFlow Demo",
  businessEmail: "",
  phone: "",
  website: "",
  description: "",
};

const SETTINGS_STORAGE_KEY = "enquiryflow_workspace_settings";

// ==========================================
// SETTINGS VIEW
// Provides workspace profile configuration
// and controls the application's existing theme.
// ==========================================

function SettingsView({ theme, onThemeChange }) {
  // ----------------------------------------
  // WORKSPACE PROFILE STATE
  // Restore saved workspace details on load.
  // ----------------------------------------

  const [settings, setSettings] = useState(() => {
    try {
      const savedSettings = localStorage.getItem(SETTINGS_STORAGE_KEY);

      return savedSettings
        ? {
            ...DEFAULT_WORKSPACE_SETTINGS,
            ...JSON.parse(savedSettings),
          }
        : DEFAULT_WORKSPACE_SETTINGS;
    } catch (error) {
      console.error("Could not load workspace settings:", error);
      return DEFAULT_WORKSPACE_SETTINGS;
    }
  });

  const [saveMessage, setSaveMessage] = useState("");
  const [saveError, setSaveError] = useState("");

  // ----------------------------------------
  // FORM INPUT HANDLING
  // ----------------------------------------

  const handleChange = (event) => {
    const { name, value } = event.target;

    setSettings((previous) => ({
      ...previous,
      [name]: value,
    }));

    setSaveMessage("");
    setSaveError("");
  };

  // ----------------------------------------
  // SAVE WORKSPACE SETTINGS
  // Persist the workspace profile locally.
  // This is appropriate for the current demo;
  // it does not imply server-side account storage.
  // ----------------------------------------

  const handleSave = (event) => {
    event.preventDefault();

    try {
      localStorage.setItem(
        SETTINGS_STORAGE_KEY,
        JSON.stringify(settings)
      );

      setSaveError("");
      setSaveMessage("Your workspace profile has been saved.");
    } catch (error) {
      console.error("Could not save workspace settings:", error);
      setSaveMessage("");
      setSaveError("Your settings could not be saved in this browser.");
    }
  };

  // ----------------------------------------
  // RESET WORKSPACE SETTINGS
  // Restore the original demo profile.
  // The current appearance preference is kept.
  // ----------------------------------------

  const handleReset = () => {
    try {
      localStorage.removeItem(SETTINGS_STORAGE_KEY);
      setSettings({ ...DEFAULT_WORKSPACE_SETTINGS });
      setSaveMessage("Workspace profile restored to its defaults.");
      setSaveError("");
    } catch (error) {
      console.error("Could not reset workspace settings:", error);
      setSaveMessage("");
      setSaveError("The workspace profile could not be reset.");
    }
  };

  // ----------------------------------------
  // SETTINGS PAGE
  // ----------------------------------------

  return (
    <section className="settings-view">

      {/* Page introduction */}
      <div className="settings-intro">
        <div>
          <span className="settings-eyebrow">WORKSPACE CONFIGURATION</span>
          <h2>Settings</h2>
          <p>
            Manage your workspace details and application preferences.
          </p>
        </div>
      </div>

      <div className="settings-layout">

        {/* ==================================
            WORKSPACE PROFILE
            Business identity and contact details.
        ================================== */}

        <section className="settings-panel">
          <div className="settings-panel-heading">
            <div className="settings-section-icon" aria-hidden="true">
              <span>W</span>
            </div>

            <div>
              <h3>Workspace profile</h3>
              <p>Set the business information associated with this workspace.</p>
            </div>
          </div>

          <form onSubmit={handleSave} className="settings-form">

            <div className="settings-field">
              <label htmlFor="businessName">Business name</label>
              <input
                id="businessName"
                name="businessName"
                type="text"
                value={settings.businessName}
                onChange={handleChange}
                placeholder="Enter your business name"
                maxLength={100}
              />
              <small>This identifies the business using EnquiryFlow.</small>
            </div>

            <div className="settings-form-grid">
              <div className="settings-field">
                <label htmlFor="businessEmail">Business email</label>
                <input
                  id="businessEmail"
                  name="businessEmail"
                  type="email"
                  value={settings.businessEmail}
                  onChange={handleChange}
                  placeholder="hello@example.com"
                  maxLength={150}
                />
              </div>

              <div className="settings-field">
                <label htmlFor="phone">Business phone</label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  value={settings.phone}
                  onChange={handleChange}
                  placeholder="+254 7XX XXX XXX"
                  maxLength={30}
                />
              </div>
            </div>

            <div className="settings-field">
              <label htmlFor="website">Website</label>
              <input
                id="website"
                name="website"
                type="url"
                value={settings.website}
                onChange={handleChange}
                placeholder="https://www.example.com"
                maxLength={200}
              />
            </div>

            <div className="settings-field">
              <label htmlFor="description">Business description</label>
              <textarea
                id="description"
                name="description"
                value={settings.description}
                onChange={handleChange}
                placeholder="Briefly describe your business..."
                rows={4}
                maxLength={500}
              />
              <small>{settings.description.length}/500 characters</small>
            </div>

            {/* Save feedback */}
            {saveMessage && (
              <div className="settings-feedback settings-feedback-success" role="status">
                {saveMessage}
              </div>
            )}

            {saveError && (
              <div className="settings-feedback settings-feedback-error" role="alert">
                {saveError}
              </div>
            )}

            {/* Workspace profile actions */}
            <div className="settings-form-actions">
              <button
                type="button"
                className="settings-reset-button"
                onClick={handleReset}
              >
                Reset profile
              </button>

              <button type="submit" className="settings-save-button">
                Save changes
              </button>
            </div>
          </form>
        </section>

        {/* ==================================
            APPEARANCE PREFERENCES
            Uses the application's shared theme.
        ================================== */}

        <section className="settings-panel appearance-panel">
          <div className="settings-panel-heading">
            <div className="settings-section-icon" aria-hidden="true">
              <span>A</span>
            </div>

            <div>
              <h3>Appearance</h3>
              <p>Choose how EnquiryFlow looks on this device.</p>
            </div>
          </div>

          <div className="appearance-options">

            {/* Light theme selection */}
            <button
              type="button"
              className={`appearance-option ${theme === "light" ? "selected" : ""}`}
              onClick={() => onThemeChange("light")}
              aria-pressed={theme === "light"}
            >
              <span className="appearance-preview light-preview">
                <span className="preview-sidebar" />
                <span className="preview-content">
                  <i />
                  <i />
                  <i />
                </span>
              </span>

              <span className="appearance-option-copy">
                <strong>Light mode</strong>
                <small>Clean and bright</small>
              </span>

              <span className="appearance-radio" aria-hidden="true" />
            </button>

            {/* Dark theme selection */}
            <button
              type="button"
              className={`appearance-option ${theme === "dark" ? "selected" : ""}`}
              onClick={() => onThemeChange("dark")}
              aria-pressed={theme === "dark"}
            >
              <span className="appearance-preview dark-preview">
                <span className="preview-sidebar" />
                <span className="preview-content">
                  <i />
                  <i />
                  <i />
                </span>
              </span>

              <span className="appearance-option-copy">
                <strong>Dark mode</strong>
                <small>Comfortable in low light</small>
              </span>

              <span className="appearance-radio" aria-hidden="true" />
            </button>

          </div>

          <p className="appearance-note">
            Your appearance preference is saved automatically and also
            applies when you use the theme control in the top navigation.
          </p>
        </section>

        {/* ==================================
            ABOUT THIS WORKSPACE
            Clearly identifies the demo environment.
        ================================== */}

        <section className="settings-panel settings-about-panel">
          <div className="settings-panel-heading">
            <div className="settings-section-icon" aria-hidden="true">
              <span>i</span>
            </div>

            <div>
              <h3>About this workspace</h3>
              <p>Information about the current EnquiryFlow environment.</p>
            </div>
          </div>

          <div className="settings-about-row">
            <span>Application</span>
            <strong>EnquiryFlow</strong>
          </div>

          <div className="settings-about-row">
            <span>Environment</span>
            <strong>Demonstration</strong>
          </div>

          <div className="settings-about-row">
            <span>Data storage</span>
            <strong>Workspace database</strong>
          </div>

          <p className="settings-about-note">
            Workspace profile preferences are currently stored in this
            browser. Enquiry and workflow records continue to use the
            existing application backend.
          </p>
        </section>

      </div>
    </section>
  );
}

// ==========================================
// END SETTINGS VIEW COMPONENT
// ==========================================

export default SettingsView;

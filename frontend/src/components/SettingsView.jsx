
import { useEffect, useState } from "react";
import "./SettingsView.css";

// ==========================================
// SETTINGS CONFIGURATION
// ==========================================

const API_URL = "http://localhost:5000/api";
const SETTINGS_STORAGE_KEY = "enquiryflow_workspace_settings";

const DEFAULT_WORKSPACE_SETTINGS = {
  businessName: "EnquiryFlow Demo",
  businessEmail: "",
  phone: "",
  website: "",
  description: "",
  defaultCurrency: "KES",
  timezone: "Africa/Nairobi",
  dateFormat: "DD/MM/YYYY",
};

// ==========================================
// SETTINGS VIEW
// Loads and saves workspace configuration
// through the EnquiryFlow backend.
// ==========================================

function SettingsView({ theme, onThemeChange }) {
  // ----------------------------------------
  // WORKSPACE SETTINGS STATE
  // ----------------------------------------

  const [settings, setSettings] = useState({
    ...DEFAULT_WORKSPACE_SETTINGS,
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [saveError, setSaveError] = useState("");

  // ----------------------------------------
  // LOAD SETTINGS FROM MONGODB
  // Migrate the previous browser profile when
  // the backend creates its first settings record.
  // ----------------------------------------

  useEffect(() => {
    let isMounted = true;

    const loadSettings = async () => {
      try {
        setLoading(true);
        setSaveError("");

        const response = await fetch(`${API_URL}/settings`);
        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Could not load workspace settings."
          );
        }

        let loadedSettings = {
          ...DEFAULT_WORKSPACE_SETTINGS,
          ...result.data,
        };

        if (result.isNew) {
          try {
            const previousSettings = localStorage.getItem(
              SETTINGS_STORAGE_KEY
            );

            if (previousSettings) {
              const parsedSettings = JSON.parse(previousSettings);

              loadedSettings = {
                ...loadedSettings,
                ...parsedSettings,
              };

              const migrationResponse = await fetch(
                `${API_URL}/settings`,
                {
                  method: "PUT",
                  headers: {
                    "Content-Type": "application/json",
                  },
                  body: JSON.stringify(loadedSettings),
                }
              );

              const migrationResult = await migrationResponse.json();

              if (!migrationResponse.ok || !migrationResult.success) {
                throw new Error(
                  migrationResult.message ||
                    "Could not migrate the previous workspace profile."
                );
              }

              loadedSettings = {
                ...DEFAULT_WORKSPACE_SETTINGS,
                ...migrationResult.data,
              };
            }
          } catch (migrationError) {
            console.error(
              "Workspace profile migration error:",
              migrationError
            );

            if (isMounted) {
              setSaveError(
                "Your previous browser profile could not be migrated automatically. Please review your details and save them."
              );
            }
          }
        }

        if (isMounted) {
          setSettings(loadedSettings);
        }
      } catch (error) {
        console.error("Could not load workspace settings:", error);

        if (isMounted) {
          setSaveError(
            error.message || "Could not connect to workspace settings."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadSettings();

    return () => {
      isMounted = false;
    };
  }, []);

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
  // SAVE ALL WORKSPACE SETTINGS
  // Saves the profile and regional preferences
  // together using one action at the bottom.
  // ----------------------------------------

  const handleSave = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setSaveMessage("");
      setSaveError("");

      const response = await fetch(`${API_URL}/settings`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(settings),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to save workspace settings."
        );
      }

      setSettings({
        ...DEFAULT_WORKSPACE_SETTINGS,
        ...result.data,
      });

      localStorage.removeItem(SETTINGS_STORAGE_KEY);

      setSaveMessage("Your workspace settings have been saved.");
    } catch (error) {
      console.error("Could not save workspace settings:", error);

      setSaveError(
        error.message || "Your workspace settings could not be saved."
      );
    } finally {
      setSaving(false);
    }
  };

  // ----------------------------------------
  // RESET WORKSPACE SETTINGS
  // Resets profile and regional preferences.
  // Appearance remains unchanged.
  // ----------------------------------------

  const handleReset = async () => {
    try {
      setSaving(true);
      setSaveMessage("");
      setSaveError("");

      const response = await fetch(`${API_URL}/settings`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(DEFAULT_WORKSPACE_SETTINGS),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to reset workspace settings."
        );
      }

      setSettings({
        ...DEFAULT_WORKSPACE_SETTINGS,
        ...result.data,
      });

      localStorage.removeItem(SETTINGS_STORAGE_KEY);

      setSaveMessage(
        "Workspace settings have been restored to their defaults."
      );
    } catch (error) {
      console.error("Could not reset workspace settings:", error);

      setSaveError(
        error.message || "Workspace settings could not be reset."
      );
    } finally {
      setSaving(false);
    }
  };

  // ----------------------------------------
  // LOADING STATE
  // ----------------------------------------

  if (loading) {
    return (
      <section className="settings-view">
        <div className="settings-intro">
          <div>
            <span className="settings-eyebrow">
              WORKSPACE CONFIGURATION
            </span>
            <h2>Settings</h2>
            <p>Loading your workspace preferences...</p>
          </div>
        </div>

        <section className="settings-panel">
          <p>Connecting to your workspace settings.</p>
        </section>
      </section>
    );
  }

  // ----------------------------------------
  // SETTINGS PAGE
  // ----------------------------------------

  return (
    <section className="settings-view">
      {/* Page introduction */}
      <div className="settings-intro">
        <div>
          <span className="settings-eyebrow">
            WORKSPACE CONFIGURATION
          </span>
          <h2>Settings</h2>
          <p>
            Manage your business identity and application preferences.
          </p>
        </div>
      </div>

      <div className="settings-layout">

        {/* ==================================
            LEFT COLUMN
            Workspace overview and environment details.
        ================================== */}

        <aside className="settings-sidebar">

          {/* Workspace overview */}
          <section className="settings-panel settings-overview-panel">
            <div className="settings-panel-heading">
              <div className="settings-section-icon" aria-hidden="true">
                <span>W</span>
              </div>

              <div>
                <h3>Your workspace</h3>
                <p>
                  The business identity and preferences currently configured.
                </p>
              </div>
            </div>

            <div className="settings-workspace-identity">
              <span className="settings-workspace-avatar">
                {(settings.businessName || "E").trim().charAt(0).toUpperCase()}
              </span>

              <div>
                <strong>{settings.businessName || "Unnamed workspace"}</strong>
                <span>Workspace profile</span>
              </div>
            </div>

            <div className="settings-overview-detail">
              <span>Business email</span>
              <strong>{settings.businessEmail || "Not configured"}</strong>
            </div>

            <div className="settings-overview-detail">
              <span>Default currency</span>
              <strong>{settings.defaultCurrency}</strong>
            </div>

            <div className="settings-overview-detail">
              <span>Timezone</span>
              <strong>{settings.timezone}</strong>
            </div>

            <div className="settings-overview-detail">
              <span>Date format</span>
              <strong>{settings.dateFormat}</strong>
            </div>
          </section>

          {/* About this workspace */}
          <section className="settings-panel settings-about-panel">
            <div className="settings-panel-heading">
              <div className="settings-section-icon" aria-hidden="true">
                <span>i</span>
              </div>

              <div>
                <h3>About this workspace</h3>
                <p>
                  Information about the current EnquiryFlow environment.
                </p>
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
              <strong>MongoDB workspace database</strong>
            </div>

            <p className="settings-about-note">
              Workspace profile and regional preferences are stored in the
              application database. Enquiries, appointments and proposals
              continue to use their existing backend modules.
            </p>
          </section>
        </aside>

        {/* ==================================
            RIGHT COLUMN
            All editable settings share one form
            and one save action at the bottom.
        ================================== */}

        <form className="settings-main" onSubmit={handleSave}>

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
                <p>
                  Set the business information associated with this workspace.
                </p>
              </div>
            </div>

            <div className="settings-form">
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
                  required
                />
                <small>
                  This identifies the business using EnquiryFlow.
                </small>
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
                <small>
                  {settings.description.length}/500 characters
                </small>
              </div>
            </div>
          </section>

          {/* ==================================
              REGIONAL PREFERENCES
              Default currency, timezone and date format.
          ================================== */}

          <section className="settings-panel">
            <div className="settings-panel-heading">
              <div className="settings-section-icon" aria-hidden="true">
                <span>R</span>
              </div>

              <div>
                <h3>Regional preferences</h3>
                <p>
                  Set the default regional conventions for your workspace.
                </p>
              </div>
            </div>

            <div className="settings-form">
              <div className="settings-field">
                <label htmlFor="defaultCurrency">Default currency</label>
                <select
                  id="defaultCurrency"
                  name="defaultCurrency"
                  value={settings.defaultCurrency}
                  onChange={handleChange}
                >
                  <option value="KES">KES — Kenyan Shilling</option>
                  <option value="USD">USD — US Dollar</option>
                  <option value="EUR">EUR — Euro</option>
                  <option value="GBP">GBP — British Pound</option>
                </select>
                <small>
                  Used as the default currency when creating new proposals.
                </small>
              </div>

              <div className="settings-field">
                <label htmlFor="timezone">Timezone</label>
                <select
                  id="timezone"
                  name="timezone"
                  value={settings.timezone}
                  onChange={handleChange}
                >
                  <option value="Africa/Nairobi">
                    Africa/Nairobi — East Africa Time
                  </option>
                  <option value="Africa/Johannesburg">
                    Africa/Johannesburg — South Africa
                  </option>
                  <option value="Europe/London">
                    Europe/London — United Kingdom
                  </option>
                  <option value="Europe/Paris">
                    Europe/Paris — Central Europe
                  </option>
                  <option value="America/New_York">
                    America/New_York — Eastern Time
                  </option>
                  <option value="America/Los_Angeles">
                    America/Los_Angeles — Pacific Time
                  </option>
                  <option value="Asia/Dubai">
                    Asia/Dubai — Gulf Standard Time
                  </option>
                  <option value="Asia/Kolkata">
                    Asia/Kolkata — India
                  </option>
                  <option value="Asia/Singapore">
                    Asia/Singapore — Singapore
                  </option>
                </select>
                <small>
                  Workspace timezone preference.
                </small>
              </div>

              <div className="settings-field">
                <label htmlFor="dateFormat">Date format</label>
                <select
                  id="dateFormat"
                  name="dateFormat"
                  value={settings.dateFormat}
                  onChange={handleChange}
                >
                  <option value="DD/MM/YYYY">
                    DD/MM/YYYY — 28/12/2026
                  </option>
                  <option value="MM/DD/YYYY">
                    MM/DD/YYYY — 12/28/2026
                  </option>
                  <option value="YYYY-MM-DD">
                    YYYY-MM-DD — 2026-12-28
                  </option>
                </select>
                <small>
                  Controls how dates are displayed in supported workspace views.
                </small>
              </div>
            </div>
          </section>

          {/* ==================================
              APPEARANCE PREFERENCES
              Theme changes remain immediate and
              use the shared application theme state.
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
                className={`appearance-option ${
                  theme === "light" ? "selected" : ""
                }`}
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
                className={`appearance-option ${
                  theme === "dark" ? "selected" : ""
                }`}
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
              Appearance is saved automatically and also applies when you
              use the theme control in the top navigation.
            </p>
          </section>

          {/* ==================================
              SHARED SETTINGS ACTIONS
              One save and reset action for the
              entire workspace profile and regional
              preferences form.
          ================================== */}

          {saveMessage && (
            <div
              className="settings-feedback settings-feedback-success"
              role="status"
            >
              {saveMessage}
            </div>
          )}

          {saveError && (
            <div
              className="settings-feedback settings-feedback-error"
              role="alert"
            >
              {saveError}
            </div>
          )}

          <div className="settings-global-actions">
            <button
              type="button"
              className="settings-reset-button"
              onClick={handleReset}
              disabled={saving}
            >
              Reset settings
            </button>

            <button
              type="submit"
              className="settings-save-button"
              disabled={saving}
            >
              {saving ? "Saving..." : "Save changes"}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}

// ==========================================
// END SETTINGS VIEW COMPONENT
// ==========================================

export default SettingsView;

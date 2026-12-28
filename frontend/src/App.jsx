// React hooks used for application state, rendering and
// applying visual preferences before the browser paints.
import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import "./App.css";

// ==========================================
// COMPONENT IMPORTS
// Each component owns its own visual styles.
// ==========================================

import AppSidebar from "./components/AppSidebar";
import AppHeader from "./components/AppHeader";
import DashboardView from "./components/DashboardView";
import EnquiriesView from "./components/EnquiriesView";
import PipelineBoard from "./components/PipelineBoard";
import FollowUpTasks from "./components/FollowUpTasks";
import AppointmentsView from "./components/AppointmentsView";
// Proposal management view.
import ProposalsView from "./components/ProposalsView";
import EnquiryDetails from "./components/EnquiryDetails";
import EnquiryForm from "./components/EnquiryForm";
import Icon from "./components/Icon";
// Branded application startup screen.
import SplashScreen from "./components/SplashScreen";
// Workspace configuration and appearance preferences.
import SettingsView from "./components/SettingsView";

// ==========================================
// APPLICATION CONFIGURATION
// ==========================================

const statuses = ["New", "Contacted", "Qualified", "Proposal", "Converted"];
const API_URL = "http://localhost:5000/api";

const ALLOWED_VIEWS = [
  "Dashboard", "Enquiries", "Lead Pipeline", "Follow-up Tasks",
  "Appointments", "Proposals", "Settings",
];

const EMPTY_FORM = {
  name: "", company: "", email: "", phone: "",
  service: "", source: "Website", notes: "",
};

// ==========================================
// APP COMPONENT
// Owns data fetching, API mutations, shared
// state and navigation between workspace views.
// ==========================================

function App() {
  // ----------------------------------------
  // CORE APPLICATION STATE
  // ----------------------------------------

  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingEnquiryId, setEditingEnquiryId] = useState(null);
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);

  // Activity history and enquiry details modal state.
  const [activityLog, setActivityLog] = useState([]);
  const [activityLoading, setActivityLoading] = useState(false);
  const [activityError, setActivityError] = useState("");
  const [detailsTab, setDetailsTab] = useState("Details");
  const [showAllActivities, setShowAllActivities] = useState(false);

  // Enquiry search, filters and pipeline drag state.
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [dragOverStatus, setDragOverStatus] = useState(null);

  // Responsive navigation and page scroll control.
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const mainContentRef = useRef(null);

  // Restore the last valid workspace page.
  const [activeView, setActiveView] = useState(() => {
    const savedView = localStorage.getItem("enquiryflow_active_view");
    return ALLOWED_VIEWS.includes(savedView) ? savedView : "Dashboard";
  });

  const [form, setForm] = useState(EMPTY_FORM);

    // ----------------------------------------
  // APPLICATION THEME
  // Restore the saved theme before the first
  // render so the splash screen and workspace
  // never briefly display the wrong theme.
  // ----------------------------------------

  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem("enquiryflow_theme");

    const initialTheme = savedTheme === "dark" ? "dark" : "light";

    // Apply the theme immediately, before the first paint.
    document.documentElement.dataset.theme = initialTheme;
    document.documentElement.style.colorScheme = initialTheme;

    return initialTheme;
  });

  // ----------------------------------------
  // LOAD ENQUIRIES
  // ----------------------------------------

  const fetchEnquiries = async () => {
    try {
      setLoading(true);
      setApiError("");

      const response = await fetch(`${API_URL}/enquiries`);
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to load enquiries.");
      }

      const formattedEnquiries = result.data.map((item) => ({
        ...item,
        date: item.date ? new Date(item.date).toLocaleString() : "Date unavailable",
      }));

      setEnquiries(formattedEnquiries);
    } catch (error) {
      console.error("Error loading enquiries:", error);
      setApiError(error.message || "Could not connect to the backend.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEnquiries();
  }, []);

  useEffect(() => {
    localStorage.setItem("enquiryflow_active_view", activeView);
  }, [activeView]);

    // ----------------------------------------
  // APPLY AND PERSIST APPLICATION THEME
  // useLayoutEffect applies changes before the
  // browser paints, avoiding a visible theme flash.
  // ----------------------------------------

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;

    localStorage.setItem("enquiryflow_theme", theme);
  }, [theme]);

  // ----------------------------------------
  // SEARCH AND FILTER
  // ----------------------------------------

  const filteredEnquiries = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return enquiries.filter((item) => {
      const matchesSearch = [item.name, item.company, item.email].some((value) =>
        String(value || "").toLowerCase().includes(searchText)
      );
      const matchesFilter = filter === "All" || item.status === filter;
      return matchesSearch && matchesFilter;
    });
  }, [enquiries, search, filter]);

  // ----------------------------------------
  // FORM INPUT HANDLING
  // ----------------------------------------

  const updateForm = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  // ----------------------------------------
  // ACTIVITY HISTORY
  // ----------------------------------------

  const fetchActivityHistory = async (enquiryId) => {
    try {
      setActivityLoading(true);
      setActivityError("");

      const response = await fetch(`${API_URL}/enquiries/${enquiryId}/activities`);
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to load activity history.");
      }

      setActivityLog(result.data);
    } catch (error) {
      console.error("Error loading activity history:", error);
      setActivityError(error.message || "Could not load activity history.");
      setActivityLog([]);
    } finally {
      setActivityLoading(false);
    }
  };

  const openEnquiry = (enquiry) => {
    setSelectedEnquiry(enquiry);
    setDetailsTab("Details");
    setShowAllActivities(false);
    fetchActivityHistory(enquiry.id);
  };

  // ----------------------------------------
  // CREATE AND EDIT ENQUIRIES
  // ----------------------------------------

  const editEnquiry = (enquiry) => {
    setForm({
      name: enquiry.name || "",
      company: enquiry.company || "",
      email: enquiry.email || "",
      phone: enquiry.phone || "",
      service: enquiry.service || "",
      source: enquiry.source || "Website",
      notes: enquiry.notes || "",
    });
    setEditingEnquiryId(enquiry.id);
    setFormError("");
    setSelectedEnquiry(null);
    setShowForm(true);
  };

  const addEnquiry = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setFormError("");

      const isEditing = Boolean(editingEnquiryId);
      const response = await fetch(
        isEditing ? `${API_URL}/enquiries/${editingEnquiryId}` : `${API_URL}/enquiries`,
        {
          method: isEditing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        }
      );

      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to save enquiry.");
      }

      const savedEnquiry = {
        ...result.data,
        date: result.data.date ? new Date(result.data.date).toLocaleString() : "Date unavailable",
      };

      if (isEditing) {
        setEnquiries((previous) =>
          previous.map((item) =>
            String(item.id) === String(editingEnquiryId) ? savedEnquiry : item
          )
        );
        setSelectedEnquiry(savedEnquiry);
        fetchActivityHistory(savedEnquiry.id);
      } else {
        setEnquiries((previous) => [savedEnquiry, ...previous]);
      }

      setForm(EMPTY_FORM);
      setEditingEnquiryId(null);
      setShowForm(false);
      setActiveView("Enquiries");
      setFilter("All");
      setSearch("");
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    } catch (error) {
      console.error("Error saving enquiry:", error);
      setFormError(error.message || "Could not save the enquiry.");
    } finally {
      setSaving(false);
    }
  };

  // ----------------------------------------
  // UPDATE ENQUIRY STATUS
  // ----------------------------------------

  const updateStatus = async (id, newStatus) => {
    const currentEnquiry = enquiries.find((item) => String(item.id) === String(id));
    if (!currentEnquiry || currentEnquiry.status === newStatus) return;

    try {
      const response = await fetch(`${API_URL}/enquiries/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to update enquiry status.");
      }

      setEnquiries((previous) =>
        previous.map((item) =>
          String(item.id) === String(id)
            ? { ...item, status: result.data.status }
            : item
        )
      );

      setSelectedEnquiry((previous) =>
        previous && String(previous.id) === String(id)
          ? { ...previous, status: result.data.status }
          : previous
      );

      if (selectedEnquiry && String(selectedEnquiry.id) === String(id)) {
        fetchActivityHistory(id);
      }
    } catch (error) {
      console.error("Error updating enquiry status:", error);
      window.alert(error.message || "Could not update enquiry status.");
    }
  };

    // ----------------------------------------
  // SAVE ENQUIRY FOLLOW-UP
  // Updates MongoDB and keeps both the enquiry
  // list and selected enquiry in sync.
  // ----------------------------------------

  const saveFollowUp = async (id, followUpDate, followUpNote) => {
    const response = await fetch(`${API_URL}/enquiries/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        followUpDate: followUpDate || null,
        followUpNote,
      }),
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Failed to save follow-up.");
    }

    const savedEnquiry = {
      ...result.data,
      date: result.data.date
        ? new Date(result.data.date).toLocaleString()
        : "Date unavailable",
    };

    // Update the enquiry in the main enquiry list.
    setEnquiries((previous) =>
      previous.map((item) =>
        String(item.id) === String(id) ? savedEnquiry : item
      )
    );

    // Update the enquiry currently displayed in the details modal.
    setSelectedEnquiry((previous) =>
      previous && String(previous.id) === String(id)
        ? savedEnquiry
        : previous
    );

    return savedEnquiry;
  };

  // ----------------------------------------
  // END SAVE ENQUIRY FOLLOW-UP
  // ----------------------------------------

  // ----------------------------------------
  // NAVIGATION AND DASHBOARD HELPERS
  // Every view change resets the page to the
  // top, including the very first navigation.
  // ----------------------------------------

  const openView = (view) => {
    setActiveView(view);
    setSelectedEnquiry(null);
    setMobileNavOpen(false);

    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    if (mainContentRef.current) {
      mainContentRef.current.scrollTop = 0;
    }
  };

  const openNewEnquiryForm = () => {
    setForm(EMPTY_FORM);
    setEditingEnquiryId(null);
    setFormError("");
    setShowForm(true);
  };

  const countStatus = (status) =>
    enquiries.filter((item) => item.status === status).length;

  const totalEnquiries = enquiries.length;
  const newEnquiries = countStatus("New");
  const converted = countStatus("Converted");

  // ----------------------------------------
  // APPLICATION LAYOUT
  // ----------------------------------------

  return (
    <div className="app-layout">
      {/* Brief branded introduction on application startup. */}
      <SplashScreen />
      <AppSidebar
        activeView={activeView}
        enquiryCount={enquiries.length}
        onNavigate={openView}
        isMobileOpen={mobileNavOpen}
      />

      {mobileNavOpen && (
        <button
          type="button"
          className="sidebar-scrim"
          aria-label="Close navigation"
          onClick={() => setMobileNavOpen(false)}
        />
      )}

      <main className="main-content" ref={mainContentRef}>

       <AppHeader
  activeView={activeView}
  onMenuClick={() => setMobileNavOpen(true)}
  theme={theme}
  onToggleTheme={() =>
    setTheme((currentTheme) =>
      currentTheme === "dark" ? "light" : "dark"
    )
  }
/>

        {/* Backend loading state */}
        {loading && (
          <div className="empty-state">
            <div><Icon name="sparkles" size={25} /></div>
            <strong>Preparing your workspace</strong>
            <p>Connecting to EnquiryFlow and loading your enquiries.</p>
          </div>
        )}

        {/* Recoverable backend error with a visible retry action */}
        {apiError && (
          <div className="empty-state error-state">
            <div><Icon name="refresh" size={25} /></div>
            <strong>We couldn't reach your workspace</strong>
            <p>{apiError}</p>
            <button className="primary-button retry-button" onClick={fetchEnquiries}>
              <Icon name="refresh" size={16} /> Try again
            </button>
          </div>
        )}

        {!loading && !apiError && activeView === "Dashboard" && (
          <DashboardView
            totalEnquiries={totalEnquiries}
            newEnquiries={newEnquiries}
            converted={converted}
            countStatus={countStatus}
            enquiries={enquiries}
            onAddEnquiry={openNewEnquiryForm}
            onNavigate={openView}
            onSelectEnquiry={openEnquiry}
          />
        )}

        {!loading && !apiError && activeView === "Enquiries" && (
          <EnquiriesView
            enquiries={enquiries}
            filteredEnquiries={filteredEnquiries}
            statuses={statuses}
            search={search}
            setSearch={setSearch}
            filter={filter}
            setFilter={setFilter}
            totalEnquiries={totalEnquiries}
            newEnquiries={newEnquiries}
            converted={converted}
            countStatus={countStatus}
            onAddEnquiry={openNewEnquiryForm}
            onSelectEnquiry={openEnquiry}
          />
        )}

        {!apiError && activeView === "Lead Pipeline" && (
          <PipelineBoard
            statuses={statuses}
            enquiries={enquiries}
            loading={loading}
            dragOverStatus={dragOverStatus}
            setDragOverStatus={setDragOverStatus}
            onStatusChange={updateStatus}
            onSelectEnquiry={openEnquiry}
          />
        )}

                {/* ==========================================
            FOLLOW-UP TASKS VIEW
            Uses the existing enquiry records and
            opens the selected enquiry for editing.
        ========================================== */}
        {!loading && !apiError && activeView === "Follow-up Tasks" && (
          <FollowUpTasks
            enquiries={enquiries}
            onSelectEnquiry={openEnquiry}
          />
        )}

                {/* ==========================================
            APPOINTMENTS VIEW
            Manages meetings linked to enquiries.
        ========================================== */}
        {!loading && !apiError && activeView === "Appointments" && (
          <AppointmentsView
            enquiries={enquiries}
            onSelectEnquiry={openEnquiry}
          />
        )}

                {/* ==========================================
            PROPOSALS VIEW
            Manages client proposals linked to enquiries.
        ========================================== */}
        {!loading && !apiError && activeView === "Proposals" && (
          <ProposalsView
            enquiries={enquiries}
            onSelectEnquiry={openEnquiry}
          />
        )}

                {/* ==========================================
            SETTINGS VIEW
            Workspace profile and appearance settings.
            Theme changes update the shared application
            theme and are persisted by the existing
            application theme effect.
        ========================================== */}

        {!loading && !apiError && activeView === "Settings" && (
          <SettingsView
            theme={theme}
            onThemeChange={setTheme}
          />
        )}

        {/* ==========================================
            FUTURE WORKSPACE MODULES
            Only show the placeholder for modules
            that have not yet been implemented.
        ========================================== */}

        {!loading && !apiError &&
          ![
            "Dashboard",
            "Enquiries",
            "Lead Pipeline",
            "Follow-up Tasks",
            "Appointments",
            "Proposals",
            "Settings",
          ].includes(activeView) && (
            <section className="page-placeholder">
              <h2>{activeView}</h2>
              <p>
                This workspace module is coming in a later development stage.
              </p>
              <span className="coming-soon">UNDER DEVELOPMENT</span>
            </section>
          )}

        <footer className="dashboard-footer">
          <span>EnquiryFlow <b>·</b> Business workflow management</span>
          <span>Demonstration environment <b>·</b> Fictional data</span>
        </footer>
      </main>

      {/* Create and edit enquiry modal */}
      {showForm && (
        <EnquiryForm
          form={form}
          updateForm={updateForm}
          saving={saving}
          editingEnquiryId={editingEnquiryId}
          formError={formError}
          onSubmit={addEnquiry}
          onClose={() => setShowForm(false)}
          onCancel={() => {
            setShowForm(false);
            setFormError("");
          }}
        />
      )}

      {/* Selected enquiry details modal */}
      {selectedEnquiry && (
        <EnquiryDetails
          enquiry={selectedEnquiry}
          statuses={statuses}
          detailsTab={detailsTab}
          setDetailsTab={setDetailsTab}
          activityLog={activityLog}
          activityLoading={activityLoading}
          activityError={activityError}
          showAllActivities={showAllActivities}
          setShowAllActivities={setShowAllActivities}
          onStatusChange={updateStatus}
          onSaveFollowUp={saveFollowUp}
          onClose={() => setSelectedEnquiry(null)}
          onEdit={editEnquiry}
        />
      )}
    </div>
  );
}

// ==========================================
// END APP COMPONENT
// ==========================================

export default App;

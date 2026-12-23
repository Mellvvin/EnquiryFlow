
import { useEffect, useMemo, useState } from "react";
import "./App.css";

// ==========================================
// COMPONENT IMPORTS
// Each component owns its own interface
// and component-specific stylesheet.
// ==========================================

import AppSidebar from "./components/AppSidebar";
import AppHeader from "./components/AppHeader";
import DashboardView from "./components/DashboardView";
import EnquiriesView from "./components/EnquiriesView";
import PipelineBoard from "./components/PipelineBoard";

import EnquiryDetails from "./components/EnquiryDetails";
import EnquiryForm from "./components/EnquiryForm";

// ==========================================
// APPLICATION CONFIGURATION
// ==========================================

const statuses = [
  "New",
  "Contacted",
  "Qualified",
  "Proposal",
  "Converted",
];

const API_URL = "http://localhost:5000/api";

const ALLOWED_VIEWS = [
  "Dashboard",
  "Enquiries",
  "Lead Pipeline",
  "Follow-up Tasks",
  "Appointments",
  "Proposals",
  "Settings",
];

// ==========================================
// APP COMPONENT
// Main application controller.
// Manages data, state, API requests and
// communication between the screen components.
// ==========================================

function App() {
  // ----------------------------------------
  // ENQUIRY DATA AND APPLICATION STATE
  // ----------------------------------------

  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState("");

  // Form state
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingEnquiryId, setEditingEnquiryId] = useState(null);

  // Selected enquiry and activity state
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);
  const [activityLog, setActivityLog] = useState([]);
  const [activityLoading, setActivityLoading] = useState(false);
  const [activityError, setActivityError] = useState("");

  // Enquiry details modal state
  const [detailsTab, setDetailsTab] = useState("Details");
  const [showAllActivities, setShowAllActivities] = useState(false);

  // Enquiry search and filtering state
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  // Pipeline drag-and-drop state
  const [dragOverStatus, setDragOverStatus] = useState(null);

  // Remember the last selected application view.
  const [activeView, setActiveView] = useState(() => {
    const savedView = localStorage.getItem(
      "enquiryflow_active_view"
    );

    return ALLOWED_VIEWS.includes(savedView)
      ? savedView
      : "Dashboard";
  });

  // New enquiry and edit form values.
  const [form, setForm] = useState({
    name: "",
    company: "",
    email: "",
    phone: "",
    service: "",
    source: "Website",
    notes: "",
  });

  // ----------------------------------------
  // LOAD ENQUIRIES FROM THE BACKEND
  // ----------------------------------------

  const fetchEnquiries = async () => {
    try {
      setLoading(true);
      setApiError("");

      const response = await fetch(`${API_URL}/enquiries`);
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to load enquiries."
        );
      }

      const formattedEnquiries = result.data.map((item) => ({
        ...item,
        date: item.date
          ? new Date(item.date).toLocaleString()
          : "Date unavailable",
      }));

      setEnquiries(formattedEnquiries);
    } catch (error) {
      console.error("Error loading enquiries:", error);

      setApiError(
        error.message || "Could not connect to the backend."
      );
    } finally {
      setLoading(false);
    }
  };

  // Load the enquiry records when the application starts.
  useEffect(() => {
    fetchEnquiries();
  }, []);

  // ----------------------------------------
  // SAVE THE CURRENT NAVIGATION VIEW
  // ----------------------------------------

  useEffect(() => {
    localStorage.setItem("enquiryflow_active_view", activeView);
  }, [activeView]);

  // ----------------------------------------
  // SEARCH AND FILTER ENQUIRIES
  // ----------------------------------------

  const filteredEnquiries = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return enquiries.filter((item) => {
      const matchesSearch = [
        item.name,
        item.company,
        item.email,
      ].some((value) =>
        String(value || "").toLowerCase().includes(searchText)
      );

      const matchesFilter =
        filter === "All" || item.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [enquiries, search, filter]);

  // ----------------------------------------
  // FORM INPUT HANDLER
  // Updates the appropriate form field.
  // ----------------------------------------

  const updateForm = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // ----------------------------------------
  // FETCH ENQUIRY ACTIVITY HISTORY
  // Loads activity records for one enquiry.
  // ----------------------------------------

  const fetchActivityHistory = async (enquiryId) => {
    try {
      setActivityLoading(true);
      setActivityError("");

      const response = await fetch(
        `${API_URL}/enquiries/${enquiryId}/activities`
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to load activity history."
        );
      }

      setActivityLog(result.data);
    } catch (error) {
      console.error("Error loading activity history:", error);

      setActivityError(
        error.message || "Could not load activity history."
      );

      setActivityLog([]);
    } finally {
      setActivityLoading(false);
    }
  };

  // ----------------------------------------
  // OPEN ENQUIRY DETAILS
  // Selects an enquiry and loads its activity.
  // ----------------------------------------

  const openEnquiry = (enquiry) => {
    setSelectedEnquiry(enquiry);
    setDetailsTab("Details");
    setShowAllActivities(false);

    fetchActivityHistory(enquiry.id);
  };

  // ----------------------------------------
  // OPEN ENQUIRY FORM FOR EDITING
  // Copies the selected enquiry into the form.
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

  // ----------------------------------------
  // CREATE OR UPDATE AN ENQUIRY
  // Uses POST for new records and PATCH
  // for existing records.
  // ----------------------------------------

  const addEnquiry = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setFormError("");

      const isEditing = Boolean(editingEnquiryId);

      const response = await fetch(
        isEditing
          ? `${API_URL}/enquiries/${editingEnquiryId}`
          : `${API_URL}/enquiries`,
        {
          method: isEditing ? "PATCH" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(form),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to save enquiry."
        );
      }

      const savedEnquiry = {
        ...result.data,
        date: result.data.date
          ? new Date(result.data.date).toLocaleString()
          : "Date unavailable",
      };

      // Update the existing enquiry or add a new one.
      if (isEditing) {
        setEnquiries((previous) =>
          previous.map((item) =>
            String(item.id) === String(editingEnquiryId)
              ? savedEnquiry
              : item
          )
        );

        setSelectedEnquiry(savedEnquiry);
        fetchActivityHistory(savedEnquiry.id);
      } else {
        setEnquiries((previous) => [
          savedEnquiry,
          ...previous,
        ]);
      }

      // Reset the form after a successful save.
      setForm({
        name: "",
        company: "",
        email: "",
        phone: "",
        service: "",
        source: "Website",
        notes: "",
      });

      setEditingEnquiryId(null);
      setShowForm(false);
      setActiveView("Enquiries");
      setFilter("All");
      setSearch("");
    } catch (error) {
      console.error("Error saving enquiry:", error);

      setFormError(
        error.message || "Could not save the enquiry."
      );
    } finally {
      setSaving(false);
    }
  };

  // ----------------------------------------
  // UPDATE ENQUIRY STATUS
  // Used by the details dropdown and
  // pipeline drag-and-drop functionality.
  // ----------------------------------------

  const updateStatus = async (id, newStatus) => {
    const currentEnquiry = enquiries.find(
      (item) => String(item.id) === String(id)
    );

    if (
      !currentEnquiry ||
      currentEnquiry.status === newStatus
    ) {
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/enquiries/${id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            status: newStatus,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to update enquiry status."
        );
      }

      // Update the enquiry in the main list.
      setEnquiries((previous) =>
        previous.map((item) =>
          String(item.id) === String(id)
            ? { ...item, status: result.data.status }
            : item
        )
      );

      // Update the open enquiry details, if applicable.
      setSelectedEnquiry((previous) =>
        previous && String(previous.id) === String(id)
          ? { ...previous, status: result.data.status }
          : previous
      );

      // Refresh activity when the open enquiry changes status.
      if (
        selectedEnquiry &&
        String(selectedEnquiry.id) === String(id)
      ) {
        fetchActivityHistory(id);
      }
    } catch (error) {
      console.error("Error updating enquiry status:", error);

      window.alert(
        error.message || "Could not update enquiry status."
      );
    }
  };

  // ----------------------------------------
  // APPLICATION VIEW HELPERS
  // ----------------------------------------

  const countStatus = (status) =>
    enquiries.filter((item) => item.status === status).length;

  const totalEnquiries = enquiries.length;
  const newEnquiries = countStatus("New");
  const converted = countStatus("Converted");

  // Navigate to a view and close any open enquiry details.
  const openView = (view) => {
    setActiveView(view);
    setSelectedEnquiry(null);
  };

  // Open a clean form for creating a new enquiry.
  const openNewEnquiryForm = () => {
    setForm({
      name: "",
      company: "",
      email: "",
      phone: "",
      service: "",
      source: "Website",
      notes: "",
    });

    setEditingEnquiryId(null);
    setFormError("");
    setShowForm(true);
  };

  // ----------------------------------------
  // MAIN APPLICATION LAYOUT
  // ----------------------------------------

  return (
    <div className="app-layout">

      {/* Main sidebar navigation */}
      <AppSidebar
        activeView={activeView}
        enquiryCount={enquiries.length}
        onNavigate={openView}
      />

      {/* Main workspace */}
      <main className="main-content">

        {/* Current page heading */}
        <AppHeader activeView={activeView} />

        {/* Backend loading message */}
        {loading && (
          <div className="empty-state">
            <strong>Loading enquiries...</strong>
            <p>Connecting to the EnquiryFlow database.</p>
          </div>
        )}

        {/* Backend error message */}
        {apiError && (
          <div className="empty-state">
            <strong>Unable to load enquiries</strong>
            <p>{apiError}</p>

            <button
              className="primary-button"
              onClick={fetchEnquiries}
            >
              Try again
            </button>
          </div>
        )}

        {/* Dashboard screen */}
        {!loading &&
          !apiError &&
          activeView === "Dashboard" && (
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

        {/* Enquiries management screen */}
        {!loading &&
          !apiError &&
          activeView === "Enquiries" && (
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

        {/* Lead pipeline screen */}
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

        {/* Screens scheduled for later development */}
        {!loading &&
          !apiError &&
          ![
            "Dashboard",
            "Enquiries",
            "Lead Pipeline",
          ].includes(activeView) && (
            <section className="page-placeholder">
              <h2>{activeView}</h2>
              <p>
                This workspace module is coming in a later
                development stage.
              </p>

              <span className="coming-soon">
                UNDER DEVELOPMENT
              </span>
            </section>
          )}

        {/* Application footer */}
        <footer className="dashboard-footer">
          EnquiryFlow · Business workflow management
          <span>
            Demonstration environment · Fictional data
          </span>
        </footer>
      </main>

      {/* New enquiry and edit enquiry modal */}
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

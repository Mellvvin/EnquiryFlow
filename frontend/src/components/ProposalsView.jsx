
import { useEffect, useMemo, useState } from "react";
import "./ProposalsView.css";
import Icon from "./Icon";
import ProposalPreview from "./ProposalPreview";

const API_URL = "http://localhost:5000/api";

// ==========================================
// PROPOSAL CONSTANTS AND DEFAULT SETTINGS
// ==========================================

const PROPOSAL_STATUSES = [
  "Draft",
  "Sent",
  "Accepted",
  "Rejected",
  "Expired",
];

const CURRENCIES = ["KES", "USD", "EUR", "GBP"];

const DEFAULT_WORKSPACE_SETTINGS = {
  businessName: "",
  businessEmail: "",
  businessPhone: "",
  businessWebsite: "",
  businessDescription: "",
  defaultCurrency: "KES",
  timezone: "Africa/Nairobi",
  dateFormat: "DD/MM/YYYY",
};

// ==========================================
// DATE AND CURRENCY HELPERS
// ==========================================

// Return today's date in local YYYY-MM-DD format.
const getLocalDate = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

// Create a fresh proposal form using the workspace currency.
const createEmptyForm = (currency = "KES") => ({
  enquiry: "",
  title: "",
  amount: "",
  currency,
  description: "",
  issueDate: getLocalDate(),
  validUntil: "",
});

// Determine the displayed status without changing the database.
const getEffectiveStatus = (proposal) => {
  if (
    proposal.status === "Sent" &&
    proposal.validUntil &&
    proposal.validUntil < getLocalDate()
  ) {
    return "Expired";
  }

  return proposal.status;
};

// Select a suitable number-formatting locale for each currency.
const getCurrencyLocale = (currency) => {
  const locales = {
    KES: "en-KE",
    USD: "en-US",
    EUR: "en-IE",
    GBP: "en-GB",
  };

  return locales[currency] || "en-KE";
};

// Format proposal amounts using the currency stored on each proposal.
const formatCurrency = (amount, currency = "KES") => {
  return new Intl.NumberFormat(getCurrencyLocale(currency), {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);
};

// Apply the saved workspace date-format preference.
// Date-only values are split directly to avoid timezone shifts.
const formatDate = (dateString, dateFormat = "DD/MM/YYYY") => {
  if (!dateString) return "Not set";

  const datePart = String(dateString).slice(0, 10);
  const parts = datePart.split("-");

  if (parts.length !== 3) return dateString;

  const [year, month, day] = parts;

  if (!year || !month || !day) return dateString;

  switch (dateFormat) {
    case "MM/DD/YYYY":
      return `${month}/${day}/${year}`;

    case "YYYY-MM-DD":
      return `${year}-${month}-${day}`;

    case "DD/MM/YYYY":
    default:
      return `${day}/${month}/${year}`;
  }
};

// ==========================================
// PROPOSALS VIEW
// Creates, edits and tracks client proposals.
// ==========================================

function ProposalsView({ enquiries, onSelectEnquiry }) {
  const [proposals, setProposals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);

  // Proposal editing, filtering and document preview state.
  const [editingId, setEditingId] = useState(null);
  const [previewProposal, setPreviewProposal] = useState(null);
  const [filter, setFilter] = useState("All");
  const [form, setForm] = useState(() => createEmptyForm());

  // Saved business identity and regional preferences.
  const [workspaceSettings, setWorkspaceSettings] = useState(
    DEFAULT_WORKSPACE_SETTINGS
  );

  // ==========================================
  // LOAD PROPOSALS
  // ==========================================

  const fetchProposals = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/proposals`);
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not load proposals.");
      }

      setProposals(result.data);
    } catch (err) {
      setError(err.message || "Could not connect to proposals.");
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // LOAD WORKSPACE SETTINGS
  // Retrieves the business identity and regional
  // preferences saved in the MongoDB workspace.
  // ==========================================

  const fetchWorkspaceSettings = async () => {
    try {
      const response = await fetch(`${API_URL}/settings`);
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Could not load workspace settings."
        );
      }

      const savedSettings = {
        ...DEFAULT_WORKSPACE_SETTINGS,
        ...result.data,
      };

      setWorkspaceSettings(savedSettings);
    } catch (err) {
      // Keep the application usable with its defaults
      // if workspace settings cannot be retrieved.
      console.error("Could not load workspace settings:", err);
    }
  };

  useEffect(() => {
    fetchProposals();
    fetchWorkspaceSettings();
  }, []);

  // ==========================================
  // FORM HANDLING
  // ==========================================

  const updateForm = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // New proposals inherit the saved workspace currency.
  const openCreateForm = () => {
    setEditingId(null);

    setForm(
      createEmptyForm(workspaceSettings.defaultCurrency || "KES")
    );

    setError("");
    setShowForm(true);
  };

  // Editing an existing proposal preserves its original currency.
  const openEditForm = (proposal) => {
    setEditingId(proposal._id);

    setForm({
      enquiry: proposal.enquiry?._id || "",
      title: proposal.title || "",
      amount: String(proposal.amount ?? ""),
      currency: proposal.currency || "KES",
      description: proposal.description || "",
      issueDate: proposal.issueDate || getLocalDate(),
      validUntil: proposal.validUntil || "",
    });

    setError("");
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);

    setForm(
      createEmptyForm(workspaceSettings.defaultCurrency || "KES")
    );
  };

  // ==========================================
  // SAVE PROPOSAL
  // ==========================================

  const saveProposal = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");

      if (form.validUntil < form.issueDate) {
        throw new Error(
          "The validity date cannot be earlier than the issue date."
        );
      }

      const response = await fetch(
        editingId
          ? `${API_URL}/proposals/${editingId}`
          : `${API_URL}/proposals`,
        {
          method: editingId ? "PATCH" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...form,
            amount: Number(form.amount),
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to save proposal.");
      }

      await fetchProposals();
      closeForm();
    } catch (err) {
      setError(err.message || "Could not save proposal.");
    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // UPDATE PROPOSAL STATUS
  // ==========================================

  const changeStatus = async (proposalId, status) => {
    try {
      setError("");

      const response = await fetch(
        `${API_URL}/proposals/${proposalId}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not update proposal status.");
      }

      setProposals((previous) =>
        previous.map((proposal) =>
          proposal._id === proposalId ? result.data : proposal
        )
      );
    } catch (err) {
      setError(err.message || "Could not update proposal status.");
    }
  };

  // ==========================================
  // PROPOSAL FILTERING AND SUMMARY
  // ==========================================

  const proposalsWithStatus = useMemo(
    () =>
      proposals.map((proposal) => ({
        ...proposal,
        displayStatus: getEffectiveStatus(proposal),
      })),
    [proposals]
  );

  // ==========================================
  // PROPOSAL SUMMARY
  // Counts statuses without combining currencies.
  // ==========================================

  const summary = useMemo(() => {
    const counts = {
      All: proposals.length,
      Draft: 0,
      Sent: 0,
      Accepted: 0,
      Rejected: 0,
      Expired: 0,
    };

    proposalsWithStatus.forEach((proposal) => {
      counts[proposal.displayStatus] += 1;
    });

    return { counts };
  }, [proposals, proposalsWithStatus]);

  const visibleProposals = useMemo(() => {
    if (filter === "All") return proposalsWithStatus;

    return proposalsWithStatus.filter(
      (proposal) => proposal.displayStatus === filter
    );
  }, [filter, proposalsWithStatus]);

  // ==========================================
  // PROPOSAL CARD
  // ==========================================

  const renderProposal = (proposal) => (
    <article className="proposal-card" key={proposal._id}>
      <div className="proposal-card-top">
        <div className="proposal-reference">
          <span>PROPOSAL REFERENCE</span>
          <strong>{proposal.reference}</strong>
        </div>

        <span
          className={`proposal-status ${proposal.displayStatus.toLowerCase()}`}
        >
          {proposal.displayStatus}
        </span>
      </div>

      <div className="proposal-card-content">
        <h3>{proposal.title}</h3>

        <p className="proposal-client">
          {proposal.enquiry?.name || "Unknown contact"}
          {proposal.enquiry?.company
            ? ` · ${proposal.enquiry.company}`
            : ""}
        </p>

        <strong className="proposal-amount">
          {formatCurrency(proposal.amount, proposal.currency)}
        </strong>

        {proposal.description && (
          <p className="proposal-description">
            {proposal.description}
          </p>
        )}

        <div className="proposal-dates">
          <span>
            <Icon name="calendar" size={14} />
            Issued:{" "}
            {formatDate(
              proposal.issueDate,
              workspaceSettings.dateFormat
            )}
          </span>

          <span>
            <Icon name="clock" size={14} />
            Valid until:{" "}
            {formatDate(
              proposal.validUntil,
              workspaceSettings.dateFormat
            )}
          </span>
        </div>
      </div>

      <div className="proposal-card-actions">
        <button
          type="button"
          onClick={() =>
            setPreviewProposal({
              ...proposal,
              status: proposal.displayStatus,
            })
          }
        >
          <Icon name="file-text" size={13} />
          Preview
        </button>

        {proposal.enquiry && (
          <button
            type="button"
            onClick={() =>
              onSelectEnquiry({
                ...proposal.enquiry,
                id: proposal.enquiry._id,
              })
            }
          >
            View enquiry
          </button>
        )}

        <button
          type="button"
          onClick={() => openEditForm(proposal)}
        >
          Edit
        </button>

        <label className="proposal-status-control">
          <span className="visually-hidden">
            Change proposal status
          </span>

          <select
            value={proposal.displayStatus}
            onChange={(event) =>
              changeStatus(proposal._id, event.target.value)
            }
            aria-label={`Change status for ${proposal.title}`}
          >
            {PROPOSAL_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </label>
      </div>
    </article>
  );

  // ==========================================
  // PROPOSALS PAGE
  // ==========================================

  return (
    <div className="proposals-page">
      <header className="proposals-header">
        <div>
          <span className="proposals-eyebrow">
            BUSINESS DEVELOPMENT
          </span>

          <h2>Proposals</h2>

          <p>
            Prepare offers, track client decisions and keep
            commercial opportunities organised.
          </p>
        </div>

        <button
          type="button"
          className="proposal-primary-button"
          onClick={openCreateForm}
        >
          <Icon name="plus" size={16} />
          New proposal
        </button>
      </header>

      {/* Proposal summary cards */}
      <section className="proposal-summary">
        <article>
          <span>Total proposals</span>
          <strong>{summary.counts.All}</strong>
        </article>

        <article>
          <span>Awaiting response</span>
          <strong>{summary.counts.Sent}</strong>
        </article>

        <article>
          <span>Accepted proposals</span>
          <strong>{summary.counts.Accepted}</strong>
        </article>

        <article>
          <span>Rejected</span>
          <strong>{summary.counts.Rejected}</strong>
        </article>
      </section>

      {/* Proposal create and edit form */}
      {showForm && (
        <form className="proposal-form" onSubmit={saveProposal}>
          <div className="proposal-form-heading">
            <div>
              <span>PROPOSAL DETAILS</span>
              <h3>{editingId ? "Edit proposal" : "Create a proposal"}</h3>
            </div>

            <button
              type="button"
              className="proposal-close-button"
              onClick={closeForm}
              aria-label="Close proposal form"
            >
              ×
            </button>
          </div>

          <div className="proposal-form-grid">
            <label>
              Related enquiry
              <select
                name="enquiry"
                value={form.enquiry}
                onChange={updateForm}
                required
              >
                <option value="">Select an enquiry</option>

                {enquiries.map((enquiry) => (
                  <option
                    key={enquiry.id || enquiry._id}
                    value={enquiry.id || enquiry._id}
                  >
                    {enquiry.name}
                    {enquiry.company ? ` · ${enquiry.company}` : ""}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Proposal title
              <input
                name="title"
                value={form.title}
                onChange={updateForm}
                placeholder="e.g. Website redesign proposal"
                maxLength="150"
                required
              />
            </label>

            <label>
              Proposed amount
              <input
                type="number"
                name="amount"
                value={form.amount}
                onChange={updateForm}
                placeholder="Enter amount"
                min="0"
                step="0.01"
                required
              />
            </label>

            <label>
              Currency
              <select
                name="currency"
                value={form.currency}
                onChange={updateForm}
              >
                {CURRENCIES.map((currency) => (
                  <option key={currency} value={currency}>
                    {currency}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Issue date
              <input
                type="date"
                name="issueDate"
                value={form.issueDate}
                onChange={updateForm}
                required
              />
            </label>

            <label>
              Valid until
              <input
                type="date"
                name="validUntil"
                value={form.validUntil}
                onChange={updateForm}
                min={form.issueDate}
                required
              />
            </label>

            <label className="proposal-description-field">
              Proposal description
              <textarea
                name="description"
                value={form.description}
                onChange={updateForm}
                placeholder="Describe the services, deliverables and terms being proposed..."
                rows="5"
                maxLength="10000"
              />
            </label>
          </div>

          {error && (
            <p className="proposal-error">{error}</p>
          )}

          <div className="proposal-form-actions">
            <button
              type="button"
              className="proposal-secondary-button"
              onClick={closeForm}
            >
              Close
            </button>

            <button
              type="submit"
              className="proposal-primary-button"
              disabled={saving}
            >
              {saving
                ? "Saving..."
                : editingId
                  ? "Save changes"
                  : "Create proposal"}
            </button>
          </div>
        </form>
      )}

      {/* Errors outside the form */}
      {error && !showForm && (
        <div className="proposal-error">
          {error}

          <button type="button" onClick={fetchProposals}>
            Retry
          </button>
        </div>
      )}

      {/* Proposal list and filters */}
      <section className="proposal-list-panel">
        <div className="proposal-list-header">
          <div>
            <span>PROPOSAL REGISTER</span>
            <h3>Your proposals</h3>
          </div>

          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            aria-label="Filter proposals"
          >
            <option value="All">
              All proposals ({summary.counts.All})
            </option>

            {PROPOSAL_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status} ({summary.counts[status]})
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="proposal-empty">
            Loading proposals...
          </div>
        ) : visibleProposals.length > 0 ? (
          <div className="proposal-list">
            {visibleProposals.map(renderProposal)}
          </div>
        ) : (
          <div className="proposal-empty">
            <span>
              <Icon name="file-text" size={26} />
            </span>

            <strong>No proposals found</strong>

            <p>
              {filter === "All"
                ? "Create your first proposal to start tracking client offers."
                : `There are no ${filter.toLowerCase()} proposals.`}
            </p>
          </div>
        )}
      </section>

      {/* ==========================================
          PROPOSAL DOCUMENT PREVIEW
          Passes saved workspace identity and regional
          preferences into the client-facing document.
      ========================================== */}
      {previewProposal && (
        <ProposalPreview
          proposal={previewProposal}
          workspaceSettings={workspaceSettings}
          onClose={() => setPreviewProposal(null)}
        />
      )}
    </div>
  );
}

// ==========================================
// END PROPOSALS VIEW
// ==========================================

export default ProposalsView;

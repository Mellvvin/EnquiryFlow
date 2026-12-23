
import "./EnquiriesView.css";
import EnquiryTable from "./EnquiryTable";

// ==========================================
// ENQUIRIES VIEW COMPONENT
// Displays enquiry totals, search and status
// filters, and the reusable enquiry table.
// ==========================================

function EnquiriesView({
  enquiries,
  filteredEnquiries,
  statuses,
  search,
  setSearch,
  filter,
  setFilter,
  totalEnquiries,
  newEnquiries,
  converted,
  countStatus,
  onAddEnquiry,
  onSelectEnquiry,
}) {
  return (
    <section className="enquiries-page">
      {/* Page heading and add button */}
      <div className="page-intro">
        <div>
          <h2>Manage your enquiries</h2>
          <p>
            Capture, organise and track every potential customer.
          </p>
        </div>

        <button className="primary-button" onClick={onAddEnquiry}>
          + Add enquiry
        </button>
      </div>

      {/* Enquiry summary cards */}
      <div className="enquiry-summary">
        <div>
          <span>All enquiries</span>
          <strong>{totalEnquiries}</strong>
        </div>

        <div>
          <span>New</span>
          <strong>{newEnquiries}</strong>
        </div>

        <div>
          <span>Qualified</span>
          <strong>{countStatus("Qualified")}</strong>
        </div>

        <div>
          <span>Converted</span>
          <strong>{converted}</strong>
        </div>
      </div>

      {/* Enquiry management table and filters */}
      <div className="panel enquiry-management-panel">
        <div className="enquiry-toolbar">
          <div>
            <h3>All enquiries</h3>
            <p>{filteredEnquiries.length} records found</p>
          </div>

          <div className="enquiry-controls">
            <input
              type="search"
              placeholder="Search contacts or companies..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />

            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
            >
              <option value="All">All statuses</option>

              {statuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>
        </div>

        <EnquiryTable
          enquiries={filteredEnquiries}
          onSelect={onSelectEnquiry}
        />

        {/* Empty search result message */}
        {filteredEnquiries.length === 0 && (
          <div className="empty-state">
            <div>⌕</div>
            <strong>No enquiries found</strong>
            <p>Try another search or change the status filter.</p>
          </div>
        )}
      </div>
    </section>
  );
}

// ==========================================
// END ENQUIRIES VIEW COMPONENT
// ==========================================

export default EnquiriesView;

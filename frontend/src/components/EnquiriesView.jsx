import "./EnquiriesView.css";
import EnquiryTable from "./EnquiryTable";
import Icon from "./Icon";

// ==========================================
// ENQUIRIES VIEW COMPONENT
// Searchable and filterable enquiry register.
// ==========================================

function EnquiriesView({
  enquiries, filteredEnquiries, statuses, search, setSearch, filter, setFilter,
  totalEnquiries, newEnquiries, converted, countStatus, onAddEnquiry, onSelectEnquiry,
}) {
  return (
    <section className="enquiries-page view-enter">
      {/* Page heading and create action */}
      <div className="page-intro">
        <div><span className="eyebrow"><Icon name="inbox" size={13} /> CUSTOMER RECORDS</span><h2>Manage your enquiries</h2><p>Capture, organise and track every potential customer.</p></div>
        <button className="primary-button" onClick={onAddEnquiry}><Icon name="plus" size={17} /> Add enquiry</button>
      </div>

      {/* Quick totals */}
      <div className="enquiry-summary">
        <div className="summary-all"><span>All enquiries</span><strong>{totalEnquiries}</strong><i><Icon name="inbox" size={17} /></i></div>
        <div className="summary-new"><span>New enquiries</span><strong>{newEnquiries}</strong><i><Icon name="sparkles" size={17} /></i></div>
        <div className="summary-qualified"><span>Qualified</span><strong>{countStatus("Qualified")}</strong><i><Icon name="target" size={17} /></i></div>
        <div className="summary-converted"><span>Converted</span><strong>{converted}</strong><i><Icon name="check" size={17} /></i></div>
      </div>

      {/* Search, filters and records */}
      <div className="panel enquiry-management-panel">
        <div className="enquiry-toolbar">
          <div><h3>All enquiries</h3><p>{filteredEnquiries.length} of {enquiries.length} records shown</p></div>
          <div className="enquiry-controls">
            <label className="search-field"><Icon name="search" size={17} /><input type="search" aria-label="Search enquiries" placeholder="Search contacts or companies..." value={search} onChange={(event) => setSearch(event.target.value)} /></label>
            <label className="filter-field"><Icon name="filter" size={16} /><select aria-label="Filter by status" value={filter} onChange={(event) => setFilter(event.target.value)}><option value="All">All statuses</option>{statuses.map((status) => <option key={status} value={status}>{status}</option>)}</select></label>
          </div>
        </div>

        {filteredEnquiries.length ? (
          <EnquiryTable enquiries={filteredEnquiries} onSelect={onSelectEnquiry} />
        ) : (
          <div className="empty-state enquiry-no-results">
            <div><Icon name="search" size={24} /></div>
            <strong>{enquiries.length ? "No matching enquiries" : "Your enquiry register is empty"}</strong>
            <p>{enquiries.length ? "Try another name, company or status filter." : "Add your first enquiry and it will appear here."}</p>
            {!enquiries.length && <button className="primary-button" onClick={onAddEnquiry}><Icon name="plus" size={16} /> Add first enquiry</button>}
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

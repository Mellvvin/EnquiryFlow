import "./EnquiryTable.css";

// ==========================================
// ENQUIRY TABLE COMPONENT
// Accessible, reusable enquiry list used by
// the Dashboard and Enquiries views.
// ==========================================

function EnquiryTable({ enquiries, onSelect }) {
  return (
    <div className="table-wrapper">
      <table>
        <thead><tr><th>CONTACT</th><th>SERVICE</th><th>RECEIVED</th><th>STATUS</th></tr></thead>
        <tbody>
          {enquiries.map((enquiry) => (
            <tr
              key={enquiry.id}
              className="clickable-row"
              onClick={() => onSelect(enquiry)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  onSelect(enquiry);
                }
              }}
              tabIndex={0}
              aria-label={`Open enquiry for ${enquiry.name}`}
            >
              <td><div className="contact-cell"><div className="contact-avatar">{enquiry.initials}</div><div><strong>{enquiry.name}</strong><small>{enquiry.company}</small></div></div></td>
              <td>{enquiry.service}</td>
              <td>{enquiry.date}</td>
              <td><span className={`status-badge ${enquiry.status.toLowerCase()}`}>{enquiry.status}</span></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ==========================================
// END ENQUIRY TABLE COMPONENT
// ==========================================

export default EnquiryTable;

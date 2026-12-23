import "./EnquiryForm.css";

function EnquiryForm({
  form,
  updateForm,
  saving,
  editingEnquiryId,
  formError,
  onSubmit,
  onClose,
  onCancel,
}) {
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <form className="enquiry-modal" onSubmit={onSubmit}>
        <div className="modal-header">
          <div>
            <span className="modal-eyebrow">
              {editingEnquiryId ? "EDIT RECORD" : "NEW RECORD"}
            </span>

            <h2>
              {editingEnquiryId ? "Edit enquiry" : "Add an enquiry"}
            </h2>

            <p>
              {editingEnquiryId
                ? "Update the details of this enquiry."
                : "Enter the details of your potential customer."}
            </p>
          </div>

          <button
            type="button"
            className="close-button"
            onClick={onClose}
          >
            ×
          </button>
        </div>

        <div className="form-grid">
          <label>
            Contact name *
            <input
              name="name"
              value={form.name}
              onChange={updateForm}
              required
              placeholder="e.g. Jane Wanjiku"
            />
          </label>

          <label>
            Company *
            <input
              name="company"
              value={form.company}
              onChange={updateForm}
              required
              placeholder="Company name"
            />
          </label>

          <label>
            Email address *
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={updateForm}
              required
              placeholder="name@company.com"
            />
          </label>

          <label>
            Phone number
            <input
              name="phone"
              value={form.phone}
              onChange={updateForm}
              placeholder="+254 ..."
            />
          </label>

          <label>
            Service required *
            <select
              name="service"
              value={form.service}
              onChange={updateForm}
              required
            >
              <option value="">Select a service</option>
              <option>Business Consulting</option>
              <option>Strategy Consultation</option>
              <option>Business Advisory</option>
              <option>Market Research</option>
              <option>Other</option>
            </select>
          </label>

          <label>
            Enquiry source
            <select
              name="source"
              value={form.source}
              onChange={updateForm}
            >
              <option>Website</option>
              <option>Email</option>
              <option>Referral</option>
              <option>LinkedIn</option>
              <option>Phone</option>
              <option>Walk-in</option>
            </select>
          </label>

          <label className="full-width">
            Notes
            <textarea
              name="notes"
              value={form.notes}
              onChange={updateForm}
              placeholder="What does the potential customer need?"
              rows="3"
            />
          </label>
        </div>

        {formError && (
          <p className="form-error">
            {formError}
          </p>
        )}

        <div className="modal-actions">
          <button
            type="button"
            className="secondary-button"
            onClick={onCancel}
            disabled={saving}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="primary-button"
            disabled={saving}
          >
            {saving
              ? "Saving..."
              : editingEnquiryId
                ? "Save changes"
                : "Save enquiry"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default EnquiryForm;

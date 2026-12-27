
import { useRef, useState } from "react";
import "./ProposalPreview.css";
import Icon from "./Icon";

// ==========================================
// PROPOSAL PREVIEW
// Displays a client-facing proposal and provides
// separate print and direct PDF download actions.
// ==========================================

function ProposalPreview({ proposal, onClose }) {
  const documentRef = useRef(null);
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState("");

  if (!proposal) return null;

  const client = proposal.enquiry || {};

  // Format the proposal amount using its selected currency.
  const formatCurrency = (amount, currency = "KES") =>
    new Intl.NumberFormat("en-KE", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(Number(amount) || 0);

  // Format stored dates without shifting them between time zones.
  const formatDate = (dateString) => {
    if (!dateString) return "Not specified";

    return new Date(`${dateString}T00:00:00`).toLocaleDateString(
      "en-GB",
      {
        day: "numeric",
        month: "long",
        year: "numeric",
      }
    );
  };

  // ==========================================
  // PRINT PROPOSAL
  // Opens the browser print dialog using the
  // dedicated A4 print stylesheet.
  // ==========================================

  const handlePrint = () => {
    setDownloadError("");
    window.print();
  };

  // ==========================================
  // DOWNLOAD PROPOSAL AS PDF
  // Generates a PDF directly instead of opening
  // the browser print dialog.
  // ==========================================

  const handleDownload = async () => {
    if (!documentRef.current || downloading) return;

    try {
      setDownloading(true);
      setDownloadError("");

      // Load the PDF generator only when it is needed.
      const html2pdfModule = await import("html2pdf.js");
      const html2pdf = html2pdfModule.default;

      // Create a safe filename from the proposal reference.
      const safeReference = String(proposal.reference || "proposal")
        .replace(/[^a-z0-9-_]/gi, "-");

      const options = {
        margin: [12, 12, 14, 12],
        filename: `${safeReference}.pdf`,
        image: {
          type: "jpeg",
          quality: 0.98,
        },
        html2canvas: {
          scale: 2,
          useCORS: true,
          backgroundColor: "#ffffff",
          scrollX: 0,
          scrollY: 0,
        },
        jsPDF: {
          unit: "mm",
          format: "a4",
          orientation: "portrait",
        },
        pagebreak: {
          mode: ["css", "legacy"],
          avoid: [
            ".proposal-document-reference",
            ".proposal-document-client",
            ".proposal-document-value",
          ],
        },
      };

      await html2pdf()
        .set(options)
        .from(documentRef.current)
        .save();
    } catch (error) {
      console.error("PDF download failed:", error);
      setDownloadError(
        "The PDF could not be generated. Please try again."
      );
    } finally {
      setDownloading(false);
    }
  };

  // ==========================================
  // PROPOSAL PREVIEW LAYOUT
  // ==========================================

  return (
    <div
      className="proposal-preview-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="proposal-preview-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="proposal-preview-title"
      >
        {/* Preview toolbar - hidden when printing */}
        <header className="proposal-preview-toolbar">
          <div>
            <span>DOCUMENT PREVIEW</span>
            <h2>Review proposal</h2>
          </div>

          <div className="proposal-preview-toolbar-actions">
            <button
              type="button"
              className="proposal-preview-print"
              onClick={handlePrint}
            >
              <Icon name="printer" size={15} />
              Print
            </button>

            <button
              type="button"
              className="proposal-preview-download"
              onClick={handleDownload}
              disabled={downloading}
            >
              <Icon name="download" size={15} />
              {downloading ? "Generating..." : "Download PDF"}
            </button>

            <button
              type="button"
              className="proposal-preview-close"
              onClick={onClose}
              aria-label="Close proposal preview"
            >
              ×
            </button>
          </div>
        </header>

        {downloadError && (
          <p className="proposal-preview-error" role="alert">
            {downloadError}
          </p>
        )}

        {/* Printable and downloadable proposal document */}
        <article
          className="proposal-document-printable"
          ref={documentRef}
        >
          <div className="proposal-document-topline">
            <span>ENQUIRYFLOW</span>
            <span>BUSINESS PROPOSAL</span>
          </div>

          <div className="proposal-document-heading">
            <span>PROPOSAL DOCUMENT</span>
            <h1 id="proposal-preview-title">{proposal.title}</h1>
            <p>A proposal prepared for your consideration.</p>
          </div>

          <div className="proposal-document-reference">
            <div>
              <span>REFERENCE</span>
              <strong>{proposal.reference}</strong>
            </div>

            <div>
              <span>STATUS</span>
              <strong>{proposal.status}</strong>
            </div>
          </div>

          <div className="proposal-document-divider" />

          {/* Client information */}
          <section className="proposal-document-client">
            <div>
              <span>PREPARED FOR</span>
              <h2>{client.name || "Client"}</h2>

              {client.company && <p>{client.company}</p>}
              {client.email && <p>{client.email}</p>}
              {client.phone && <p>{client.phone}</p>}
            </div>

            <div className="proposal-document-dates">
              <div>
                <span>ISSUE DATE</span>
                <strong>{formatDate(proposal.issueDate)}</strong>
              </div>

              <div>
                <span>VALID UNTIL</span>
                <strong>{formatDate(proposal.validUntil)}</strong>
              </div>
            </div>
          </section>

          {/* Proposed amount */}
          <section className="proposal-document-value">
            <span>PROPOSED INVESTMENT</span>
            <strong>
              {formatCurrency(proposal.amount, proposal.currency)}
            </strong>
          </section>

          {/* Proposal description */}
          <section className="proposal-document-description">
            <h2>Proposal overview</h2>

            {proposal.description ? (
              <p>{proposal.description}</p>
            ) : (
              <p>No proposal description has been provided.</p>
            )}
          </section>

          {/* Document footer */}
          <footer className="proposal-document-footer">
            <div>
              <strong>{proposal.reference}</strong>
              <span>
                This document was prepared using EnquiryFlow.
              </span>
            </div>

            <span>End of proposal</span>
          </footer>
        </article>
      </section>
    </div>
  );
}

// ==========================================
// END PROPOSAL PREVIEW
// ==========================================

export default ProposalPreview;

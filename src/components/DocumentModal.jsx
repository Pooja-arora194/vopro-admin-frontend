import React from 'react';
import { X, FileText, Download, ShieldCheck, Eye, EyeOff } from 'lucide-react';
import StatusBadge from './StatusBadge';
import '../styles/Modals.css';
import '../styles/AdminDocumentModals.css';

const DocumentModal = ({ doc, onClose, onToggleVisibility, isAdmin = false }) => {
  if (!doc) return null;

  const handleDownload = () => {
    window.open(`/api/documents/${doc._id}/download`, '_blank');
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="adm-header-title-row">
            <div className="modal-header-icon-box modal-header-icon-primary">
              <FileText size={20} />
            </div>
            <div>
              <h3 className="adm-docmodal-title">
                {doc.title}
              </h3>
              <div className="adm-docmodal-subrow">
                <StatusBadge status={doc.status} />
                <span className="adm-docmodal-version">
                  Version {doc.version || '1.0'}
                </span>
              </div>
            </div>
          </div>
          <button onClick={onClose} className="modal-close-btn">
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          {/* Metadata Grid */}
          <div className="modal-highlight-box modal-grid-2col">
            <div>
              <div className="adm-meta-label">
                Category
              </div>
              <div className="adm-meta-value">
                {doc.category}
              </div>
            </div>

            <div>
              <div className="adm-meta-label">
                File Size
              </div>
              <div className="adm-meta-value">
                {(doc.fileSize / 1024).toFixed(1)} KB
              </div>
            </div>

            <div>
              <div className="adm-meta-label">
                Effective Date
              </div>
              <div className="adm-meta-value">
                {new Date(doc.effectiveDate || doc.createdAt).toLocaleDateString()}
              </div>
            </div>

            <div>
              <div className="adm-meta-label">
                Customer Visibility
              </div>
              <div className={`adm-visibility-badge ${doc.visibleToCustomer ? 'adm-vis-published' : 'adm-vis-internal'}`}>
                {doc.visibleToCustomer ? <Eye size={14} /> : <EyeOff size={14} />}
                <span>{doc.visibleToCustomer ? 'Published to Customer' : 'Internal Only'}</span>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="adm-desc-section">
            <div className="adm-desc-heading">
              Document Summary & Scope:
            </div>
            <p className="adm-desc-body">
              {doc.description || 'Official contract documentation issued and governed under the laws of England and Wales.'}
            </p>
          </div>

          {/* Verification Badge */}
          <div className="scan-progress-banner scan-progress-clean">
            <ShieldCheck size={20} color="var(--success)" />
            <div className="adm-certified-text">
              <strong>VoPro Certified Document:</strong> Digitally signed and archived in encrypted compliance vault.
            </div>
          </div>
        </div>

        <div className="modal-footer">
          {isAdmin && onToggleVisibility && (
            <button
              className="btn btn-secondary adm-mr-auto"
              onClick={() => onToggleVisibility(doc._id)}
            >
              {doc.visibleToCustomer ? <EyeOff size={16} /> : <Eye size={16} />}
              <span>{doc.visibleToCustomer ? 'Hide from Customer' : 'Make Visible to Customer'}</span>
            </button>
          )}

          <button className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
          <button className="btn btn-primary" onClick={handleDownload}>
            <Download size={16} />
            <span>Download Document</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default DocumentModal;

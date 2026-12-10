import React, { useState } from 'react';
import api from '../services/api';
import {
  X,
  Save,
  FileText,
  AlertCircle,
  Loader2,
  Paperclip,
  Download
} from 'lucide-react';
import '../styles/Modals.css';
import '../styles/AdminDocumentModals.css';

const AdminDocumentEditModal = ({ doc, onClose, onSuccess }) => {
  const [title, setTitle] = useState(doc?.title || '');
  const [category, setCategory] = useState(doc?.category || 'Agreement');
  const [status, setStatus] = useState(doc?.status || 'Active');
  const [version, setVersion] = useState(doc?.version || '1.0');
  const [description, setDescription] = useState(doc?.description || '');
  const [visibleToCustomer, setVisibleToCustomer] = useState(doc?.visibleToCustomer ?? true);
  const [newFile, setNewFile] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});

  const formatFileSize = (bytes) => {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    const errs = {};
    if (!title.trim() || title.trim().length < 2) {
      errs.title = 'Document title must be at least 2 characters';
    }
    if (!version.trim()) {
      errs.version = 'Document version is required';
    }
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('title', title.trim());
      formData.append('category', category);
      formData.append('status', status);
      formData.append('version', version.trim());
      formData.append('description', description.trim());
      formData.append('visibleToCustomer', visibleToCustomer);
      if (newFile) formData.append('file', newFile);

      const res = await api.put(`/documents/${doc._id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (res.data.success) {
        if (onSuccess) onSuccess(res.data.document);
        onClose();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update document details.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content adm-modal-600" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="adm-header-title-row">
            <div className="modal-header-icon-box adm-icon-purple-12">
              <FileText size={18} />
            </div>
            <div>
              <h3 className="adm-header-title-sm">
                Edit Document Metadata
              </h3>
              <p className="adm-header-subtitle">
                {doc?.company?.companyName || doc?.company?.primaryUserName || doc?.company?.billingContact?.name || 'Update document classification & customer visibility'}
              </p>
            </div>
          </div>

          <button className="btn-close" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && (
              <div className="scan-progress-banner adm-error-banner">
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            <div className="modal-grid-2col adm-mb-12">
              <div className="form-group">
                <label className="form-label">Document Title *</label>
                <input
                  type="text"
                  className={`form-input ${fieldErrors.title ? 'adm-input-error' : ''}`}
                  placeholder="Document Title"
                  value={title}
                  onChange={(e) => { setTitle(e.target.value); setFieldErrors(p => ({ ...p, title: '' })); }}
                />
                {fieldErrors.title && <span className="adm-field-error">{fieldErrors.title}</span>}
              </div>

              <div className="form-group">
                <label className="form-label">Version</label>
                <input
                  type="text"
                  className={`form-input ${fieldErrors.version ? 'adm-input-error' : ''}`}
                  placeholder="1.0"
                  value={version}
                  onChange={(e) => { setVersion(e.target.value); setFieldErrors(p => ({ ...p, version: '' })); }}
                />
                {fieldErrors.version && <span className="adm-field-error">{fieldErrors.version}</span>}
              </div>
            </div>

            <div className="modal-grid-2col adm-mb-12">
              <div className="form-group">
                <label className="form-label">Category</label>
                <select
                  className="form-select"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  <option value="Agreement">Agreement / Contract</option>
                  <option value="SLA">Service Level Agreement (SLA)</option>
                  <option value="Amendment">Contract Amendment</option>
                  <option value="Compliance">Compliance & ISO</option>
                  <option value="Supporting">Supporting Technical Doc</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Status</label>
                <select
                  className="form-select"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <option value="Active">Active</option>
                  <option value="Under Review">Under Review</option>
                  <option value="Signed">Signed</option>
                  <option value="Superseded">Superseded</option>
                  <option value="Archived">Archived</option>
                </select>
              </div>
            </div>

            {/* File Box */}
            <div className="form-group">
              <label className="form-label">Document File</label>
              <div
                className={`admin-file-dropzone ${newFile ? 'adm-dropzone-active' : ''}`}
                onClick={() => document.getElementById('edit-doc-file-input').click()}
              >
                {newFile ? (
                  <div className="adm-file-row">
                    <Paperclip size={13} color="#6D2CF9" className="adm-shrink-0" />
                    <span className="adm-file-name-truncate">
                      {newFile.name}
                    </span>
                    <span className="adm-file-size-purple">{formatFileSize(newFile.size)}</span>
                    <button type="button" onClick={(e) => { e.stopPropagation(); setNewFile(null); }}
                      className="adm-file-clear-btn">
                      <X size={13} />
                    </button>
                  </div>
                ) : (
                  <div className="adm-file-row">
                    <Paperclip size={13} color="#6D2CF9" className="adm-shrink-0" />
                    <span className="adm-file-name-truncate">
                      {doc?.originalName || doc?.fileName || 'No file attached'}
                    </span>
                    {doc?.fileSize && (
                      <span className="adm-file-size-muted">{formatFileSize(doc.fileSize)}</span>
                    )}
                    <span className="adm-file-replace-label">Replace</span>
                  </div>
                )}
              </div>
              <input id="edit-doc-file-input" type="file" className="adm-hidden-input"
                onChange={(e) => { if (e.target.files[0]) setNewFile(e.target.files[0]); }} />
            </div>

            <div className="form-group">
              <label className="form-label">Description / Scope</label>
              <textarea
                className="form-textarea"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary btn-sm" onClick={onClose} disabled={loading}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-sm" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 size={14} className="spin-icon" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Save size={14} />
                  <span>Save Changes</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminDocumentEditModal;


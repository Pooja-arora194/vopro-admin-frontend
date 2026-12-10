import React, { useState, useEffect } from 'react';
import { X, Save, AlertCircle, History, Lock, Loader2, Building2, Clock, User } from 'lucide-react';
import api from '../services/api';
import '../styles/Modals.css';
import '../styles/AdminSharedComponents.css';

const InternalNoteModal = ({
  companyId: initialCompanyId = '',
  companies = [],
  note = null,
  onClose,
  onSuccess
}) => {
  const isEditing = !!note;

  const [selectedCompanyId, setSelectedCompanyId] = useState(initialCompanyId || (note?.company?._id || note?.company || ''));
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('General Account Update');
  const [priority, setPriority] = useState('Normal');
  const [pinned, setPinned] = useState(false);
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    if (initialCompanyId && initialCompanyId !== 'All') {
      setSelectedCompanyId(initialCompanyId);
    } else if (companies.length > 0 && !selectedCompanyId && !note) {
      setSelectedCompanyId(companies[0]._id);
    }
  }, [initialCompanyId, companies]);

  useEffect(() => {
    if (note) {
      setTitle(note.title || '');
      setContent(note.content || '');
      setCategory(note.category || 'General Account Update');
      setPriority(note.priority || 'Normal');
      setPinned(!!note.pinned);
      if (note.company) {
        setSelectedCompanyId(note.company._id || note.company);
      }
    }
  }, [note]);

  const categories = [
    'General Account Update',
    'Credit & Billing Risk',
    'Technical Infrastructure',
    'Contract Negotiation',
    'Executive Meeting',
    'Escalation',
    'Commercial',
    'Compliance',
    'Billing',
    'General'
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    const errs = {};
    if (!isEditing && !selectedCompanyId) errs.company = 'Please select a company';
    if (!title.trim() || title.trim().length < 3) errs.title = 'Subject must be at least 3 characters';
    if (!content.trim() || content.trim().length < 10) errs.content = 'Content must be at least 10 characters';
    if (isEditing && content.trim() !== note.content.trim() && !reason.trim()) errs.reason = 'Reason is required for amendments';
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setLoading(true);

    try {
      if (isEditing) {
        const res = await api.put(`/internal-notes/${note._id}`, {
          companyId: selectedCompanyId,
          title: title.trim(),
          content: content.trim(),
          category,
          reason: reason.trim(),
          priority,
          pinned
        });
        if (res.data.success) {
          onSuccess(res.data.note, 'Internal note amendment saved successfully.');
          onClose();
        }
      } else {
        const res = await api.post('/internal-notes', {
          companyId: selectedCompanyId,
          title: title.trim(),
          content: content.trim(),
          category,
          priority,
          pinned
        });
        if (res.data.success) {
          onSuccess(res.data.note, 'Private internal note created successfully.');
          onClose();
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save internal note. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content admsc-note-modal-content" onClick={(e) => e.stopPropagation()}>
        {/* Modal Header */}
        <div className="modal-header">
          <div className="admsc-modal-title-row">
            <div className="modal-header-icon-box modal-header-icon-warning">
              <Lock size={18} />
            </div>
            <div>
              <h3 className="admsc-modal-title-lg">
                {isEditing ? 'Private Internal Note' : 'Add Private Internal Account Note'}
              </h3>
            </div>
          </div>
          <button onClick={onClose} className="modal-close-btn" disabled={loading}>
            <X size={18} />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="admsc-note-form">
          {error && (
            <div className="admsc-error-banner">
              <AlertCircle size={16} className="admsc-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Row 1: Customer Account + Note Title */}
          <div className="modal-grid-2col admsc-mb-16">
            {/* Customer Account - always show when companies available */}
            {(companies.length > 0) ? (
              <div className="form-group">
                <label className="form-label admsc-label-icon-row">
                  <Building2 size={13} color="#6D2CF9" />
                  <span>Company *</span>
                </label>
                {isEditing ? (
                  <select
                    className="form-select"
                    value={selectedCompanyId}
                    onChange={(e) => setSelectedCompanyId(e.target.value)}
                  >
                    {companies.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.companyName || c.primaryUserName || c.billingContact?.name} ({c.accountNumber})
                      </option>
                    ))}
                  </select>
                ) : (
                  <select
                    className="form-select"
                    value={selectedCompanyId}
                    onChange={(e) => setSelectedCompanyId(e.target.value)}
                  >
                    <option value="">-- Select Company --</option>
                    {companies.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.companyName || c.primaryUserName || c.billingContact?.name} ({c.accountNumber})
                      </option>
                    ))}
                  </select>
                )}
              </div>
            ) : null}
            <div className="form-group">
              <label className="form-label">Note Subject / Interaction Title *</label>
              <input
                type="text"
                className={`form-input${fieldErrors.title ? ' admsc-input-error' : ''}`}
                placeholder="Enter note subject"
                value={title}
                onChange={(e) => { setTitle(e.target.value); setFieldErrors(p => ({ ...p, title: '' })); }}
              />
              {fieldErrors.title && <span className="admsc-field-error">{fieldErrors.title}</span>}
            </div>
          </div>

          {/* Row 2: Category + Priority */}
          <div className="modal-grid-2col admsc-mb-16">
            <div className="form-group">
              <label className="form-label">Category</label>
              <select
                className="form-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Priority</label>
              <select
                className="form-select"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                <option value="Low">Low</option>
                <option value="Normal">Normal</option>
                <option value="High">High</option>
                <option value="Urgent">Urgent Escalation</option>
              </select>
            </div>
          </div>

          {/* Note Content */}
          <div className="form-group admsc-mb-16">
            <label className="form-label"><span>Note & Discussion Details *</span></label>
            <textarea
              className={`form-textarea${fieldErrors.content ? ' admsc-input-error' : ''}`}
              rows={6}
              placeholder="Record detailed notes..."
              value={content}
              onChange={(e) => { setContent(e.target.value); setFieldErrors(p => ({ ...p, content: '' })); }}
            />
            {fieldErrors.content && <span className="admsc-field-error">{fieldErrors.content}</span>}
          </div>

          {/* Pin Checkbox */}
          <div className="admsc-pin-box">
            <input
              type="checkbox"
              id="pin-note-checkbox"
              className="custom-checkbox"
              checked={pinned}
              onChange={(e) => setPinned(e.target.checked)}
            />
            <label htmlFor="pin-note-checkbox" className="admsc-pin-label">
              Pin note to top of this customer's account timeline
            </label>
          </div>

          {/* Revision History (Chronological Amendments) */}
          {note?.amendments && note.amendments.length > 0 && (
            <div className="admsc-amendments-box">
              <div className="admsc-amendments-title">
                <History size={16} color="#6D2CF9" />
                <span>Chronological Amendment History ({note.amendments.length} revision{note.amendments.length > 1 ? 's' : ''}):</span>
              </div>
              <div className="admsc-amendments-list">
                {[...note.amendments].reverse().map((am, idx) => (
                  <div key={idx} className="admsc-amendment-item">
                    <div className="admsc-amendment-meta">
                      <span className="admsc-amendment-author">
                        Amended by: {am.amendedByName || am.amendedBy?.name || 'VoPro Staff'}
                      </span>
                      <span>
                        {new Date(am.amendedAt).toLocaleString()}
                      </span>
                    </div>
                    {am.reason && (
                      <div className="admsc-amendment-reason">
                        Reason: {am.reason}
                      </div>
                    )}
                    <div className="admsc-amendment-prev">
                      "{am.previousContent}"
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </form>

        {/* Modal Footer */}
        <div className="modal-footer">
          <button type="button" className="btn btn-secondary" onClick={onClose} disabled={loading}>
            Cancel
          </button>
          <button type="button" className="btn btn-primary admsc-btn-icon-row" onClick={handleSubmit} disabled={loading}>
            {loading ? (
              <>
                <Loader2 size={15} className="spin-icon" />
                <span>Saving Record...</span>
              </>
            ) : (
              <>
                <Save size={15} />
                <span>{isEditing ? 'Save' : 'Save Private Note'}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default InternalNoteModal;

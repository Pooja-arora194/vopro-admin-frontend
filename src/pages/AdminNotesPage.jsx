import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';
import {
  StickyNote, PlusCircle, Lock, Pin, Clock,
  User, Edit2, Trash2, Building2, Loader2,
  Search, History, ChevronDown, ChevronUp, ChevronRight,
  ChevronsDown, ChevronsUp, AlertTriangle, CheckCircle2, X
} from 'lucide-react';
import InternalNoteModal from '../components/InternalNoteModal';
import '../styles/AdminDashboard.css';
import '../styles/AdminNotes.css';

const AdminNotesPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const initialCompId = searchParams.get('companyId') || 'All';

  const [companies, setCompanies] = useState([]);
  const [selectedCompId, setSelectedCompId] = useState(initialCompId);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [expandedAmendments, setExpandedAmendments] = useState({});
  const [expandedNotes, setExpandedNotes] = useState({});
  const [deleteConfirm, setDeleteConfirm] = useState(null); // { id, title }

  useEffect(() => {
    api.get('/admin/companies')
      .then(res => { if (res.data.success) setCompanies(res.data.companies || []); })
      .catch(() => {});
  }, []);

  const fetchNotes = async () => {
    try {
      setLoading(true);
      const params = [];
      if (selectedCompId !== 'All') params.push(`companyId=${selectedCompId}`);
      if (categoryFilter !== 'All') params.push(`category=${encodeURIComponent(categoryFilter)}`);
      if (searchTerm.trim()) params.push(`search=${encodeURIComponent(searchTerm.trim())}`);
      const res = await api.get('/internal-notes' + (params.length ? `?${params.join('&')}` : ''));
      if (res.data.success) setNotes(res.data.notes || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchNotes(); }, [selectedCompId, categoryFilter, searchTerm]);

  const showToast = (msg, type = 'success') => {
    if (type === 'delete' || type === 'error') toast.error(msg);
    else toast.success(msg);
  };

  const handleDeleteNote = async (noteId, noteTitle) => {
    try {
      const res = await api.delete(`/internal-notes/${noteId}`);
      if (res.data.success) { showToast('Note deleted successfully.', 'delete'); fetchNotes(); }
    } catch (err) { toast.error('Failed to delete note.'); }
    setDeleteConfirm(null);
  };

  const toggleAmendments = (noteId) =>
    setExpandedAmendments(prev => ({ ...prev, [noteId]: !prev[noteId] }));

  const sortedNotes = [...notes].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const allNotesExpanded = sortedNotes.length > 0 && sortedNotes.every(n => !!expandedNotes[n._id]);

  const toggleNote = (noteId) =>
    setExpandedNotes(prev => ({ ...prev, [noteId]: !prev[noteId] }));

  const toggleAllNotes = () => {
    if (allNotesExpanded) {
      setExpandedNotes({});
    } else {
      const next = {};
      sortedNotes.forEach(n => { next[n._id] = true; });
      setExpandedNotes(next);
    }
  };

  const totalNotes  = notes.length;
  const pinnedCount = notes.filter(n => n.pinned).length;
  const urgentCount = notes.filter(n => n.priority === 'Urgent' || n.priority === 'High').length;
  const amendedCount= notes.filter(n => n.amendments?.length > 0).length;

  const categories = [
    'All','General Account Update','Credit & Billing Risk','Technical Infrastructure',
    'Contract Negotiation','Executive Meeting','Escalation','Commercial','Compliance','Billing'
  ];

  const priorityBadge = (p) => {
    if (p === 'Urgent') return <span className="notes-badge notes-badge-urgent">🚨 Urgent</span>;
    if (p === 'High')   return <span className="notes-badge notes-badge-high">High</span>;
    if (p === 'Low')    return <span className="notes-badge notes-badge-low">Low</span>;
    return <span className="notes-badge notes-badge-normal">Normal</span>;
  };

  return (
    <div className="page-container">

      {/* Header */}
      <div className="notes-page-header">
        <div>
          <div className="notes-page-title-row">
            <h1 className="notes-page-title">Internal Account Notes</h1>
          </div>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => { setEditingNote(null); setShowNoteModal(true); }}>
          <PlusCircle size={14} />
          <span>Add Note</span>
        </button>
      </div>

      {/* Stats row */}
      <div className="notes-stats-row">
        <div className="notes-stat-card">
          <div className="notes-stat-icon notes-stat-purple"><StickyNote size={16} /></div>
          <div>
            <div className="notes-stat-num">{totalNotes}</div>
            <div className="notes-stat-label">Total Notes</div>
          </div>
        </div>
        <div className="notes-stat-card">
          <div className="notes-stat-icon notes-stat-orange"><Pin size={16} /></div>
          <div>
            <div className="notes-stat-num notes-stat-orange-txt">{pinnedCount}</div>
            <div className="notes-stat-label">Pinned</div>
          </div>
        </div>
        <div className="notes-stat-card">
          <div className="notes-stat-icon notes-stat-red"><AlertTriangle size={16} /></div>
          <div>
            <div className="notes-stat-num notes-stat-red-txt">{urgentCount}</div>
            <div className="notes-stat-label">High / Urgent</div>
          </div>
        </div>
        <div className="notes-stat-card">
          <div className="notes-stat-icon notes-stat-cyan"><History size={16} /></div>
          <div>
            <div className="notes-stat-num notes-stat-cyan-txt">{amendedCount}</div>
            <div className="notes-stat-label">Amended</div>
          </div>
        </div>
      </div>

      {/* Filters — single row */}
      <div className="notes-filter-bar">
        <select
          className="form-select admnotes-filter-select admnotes-filter-company"
          value={selectedCompId}
          onChange={e => setSelectedCompId(e.target.value)}>
          <option value="All">All Companies</option>
          {companies.map(c => <option key={c._id} value={c._id}>{c.companyName || c.primaryUserName || c.billingContact?.name || c.accountNumber}</option>)}
        </select>

        <select
          className="form-select admnotes-filter-select admnotes-filter-category"
          value={categoryFilter}
          onChange={e => setCategoryFilter(e.target.value)}>
          {categories.map(c => <option key={c} value={c}>{c === 'All' ? 'All Categories' : c}</option>)}
        </select>

        <div className="notes-search-box">
          <Search size={13} className="notes-search-icon" />
          <input type="text"
            className="form-select admnotes-search-input"
            placeholder="Search notes..."
            value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
        </div>

        {(selectedCompId !== 'All' || categoryFilter !== 'All' || searchTerm) && (
          <button className="btn btn-secondary btn-sm"
            onClick={() => { setSelectedCompId('All'); setCategoryFilter('All'); setSearchTerm(''); }}>
            Reset
          </button>
        )}

        {sortedNotes.length > 0 && (
          <button
            type="button"
            className="btn btn-secondary btn-sm admnotes-expand-all-btn"
            onClick={toggleAllNotes}
          >
            {allNotesExpanded ? <ChevronsUp size={13} /> : <ChevronsDown size={13} />}
            <span>{allNotesExpanded ? 'Collapse All' : 'Expand All'}</span>
          </button>
        )}
      </div>

      {/* Notes list */}
      {loading ? (
        <div className="notes-loading">
          <Loader2 size={18} className="spin-icon" color="#6D2CF9" />
          <span>Loading notes...</span>
        </div>
      ) : notes.length === 0 ? (
        <div className="notes-empty">
          <StickyNote size={32} color="#6D2CF9" className="admnotes-empty-icon" />
          <div className="notes-empty-title">No notes found</div>
          <button className="btn btn-primary btn-sm"
            onClick={() => { setEditingNote(null); setShowNoteModal(true); }}>
            <PlusCircle size={13} /><span>Add First Note</span>
          </button>
        </div>
      ) : (
        <div className="notes-list">
          {sortedNotes.map(note => {
            const hasAmendments = note.amendments?.length > 0;
            const isExpanded = !!expandedAmendments[note._id];
            const isNoteExpanded = !!expandedNotes[note._id];
            const author = note.author?.name || note.authorName || 'VoPro Staff';

            return (
              <div key={note._id} className={`note-item ${note.pinned ? 'note-item-pinned' : ''}`}>

                {/* Collapsible Header Row */}
                <div className="note-collapse-header" onClick={() => toggleNote(note._id)}>
                  <div className="note-collapse-left">
                    {isNoteExpanded
                      ? <ChevronDown size={15} color="#6D2CF9" className="admnotes-icon-shrink" />
                      : <ChevronRight size={15} color="#64748B" className="admnotes-icon-shrink" />
                    }
                    {note.pinned && <Pin size={13} color="#FF6633" className="admnotes-icon-shrink" />}
                    <span className="note-item-title capitalize-first admnotes-item-title">
                      {note.title}
                    </span>
                    {note.company && (
                      <span
                        className="note-company-tag"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/admin/companies/${note.company._id || note.company}`);
                        }}
                      >
                        <Building2 size={10} />
                        <span className="capitalize-first">
                          {note.company.companyName || note.company.primaryUserName || note.company.billingContact?.name || note.company.accountNumber || '—'}
                        </span>
                      </span>
                    )}
                  </div>
                  <div className="note-item-actions" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm note-action-btn"
                      title={isNoteExpanded ? 'Collapse' : 'Expand'}
                      onClick={() => toggleNote(note._id)}
                    >
                      {isNoteExpanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                    </button>
                    <button className="btn btn-secondary btn-sm note-action-btn"
                      onClick={() => { setEditingNote(note); setShowNoteModal(true); }}>
                      <Edit2 size={12} className="admnotes-edit-icon" />
                    </button>
                    <button className="btn btn-secondary btn-sm note-action-btn note-delete-btn"
                      onClick={() => setDeleteConfirm({ id: note._id, title: note.title })}>
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>

                {/* Expanded Body */}
                {isNoteExpanded && (
                  <div className="note-item-body">
                    {/* Content */}
                    <div className="note-item-content">{note.content}</div>

                    {/* Footer — date, author, amendments */}
                    <div className="note-item-footer">
                      <div className="note-item-meta">
                        <span className="note-item-author">
                          <User size={12} color="#6D2CF9" />
                          <span>{author}</span>
                        </span>
                        <span className="note-meta-sep">·</span>
                        <span className="note-item-time">
                          <Clock size={11} />
                          {new Date(note.createdAt).toLocaleString()}
                        </span>
                      </div>

                      {hasAmendments && (
                        <button className="note-amendments-btn"
                          onClick={() => toggleAmendments(note._id)}>
                          <History size={11} />
                          <span>{note.amendments.length} Amendment{note.amendments.length > 1 ? 's' : ''}</span>
                          {isExpanded ? <ChevronUp size={11} /> : <ChevronDown size={11} />}
                        </button>
                      )}
                    </div>

                    {/* Amendments */}
                    {hasAmendments && isExpanded && (
                      <div className="note-amendments-trail">
                        {[...note.amendments].reverse().map((am, i) => (
                          <div key={i} className="note-amendment-item">
                            <div className="note-amendment-header">
                              <span className="note-amendment-by">{am.amendedByName || am.amendedBy?.name || 'VoPro Staff'}</span>
                              <span className="note-amendment-time"><Clock size={10} />{new Date(am.amendedAt).toLocaleString()}</span>
                            </div>
                            {am.reason && <div className="note-amendment-reason">Reason: {am.reason}</div>}
                            <div className="note-amendment-prev">"{am.previousContent}"</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {showNoteModal && (
        <InternalNoteModal
          companyId={selectedCompId}
          companies={companies}
          note={editingNote}
          onClose={() => setShowNoteModal(false)}
          onSuccess={(_, msg) => { showToast(msg || 'Note saved successfully.', 'success'); fetchNotes(); }}
        />
      )}

      {/* Delete Confirm Modal */}
      {deleteConfirm && (
        <div className="modal-overlay" onClick={() => setDeleteConfirm(null)}>
          <div className="modal-content admnotes-delete-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="admnotes-delete-header-left">
                <div className="modal-header-icon-box admnotes-delete-icon-box">
                  <Trash2 size={18} />
                </div>
                <div>
                  <h3 className="admnotes-delete-title">Delete Note</h3>
                  <p className="admnotes-delete-subtitle">This action cannot be undone</p>
                </div>
              </div>
              <button className="modal-close-btn" onClick={() => setDeleteConfirm(null)}><X size={16} /></button>
            </div>
            <div className="modal-body">
              <p className="admnotes-delete-msg">
                Are you sure you want to delete <strong>"{deleteConfirm.title}"</strong>?
              </p>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary btn-sm" onClick={() => setDeleteConfirm(null)}>Cancel</button>
              <button className="btn btn-sm admnotes-delete-confirm-btn"
                onClick={() => handleDeleteNote(deleteConfirm.id, deleteConfirm.title)}>
                <Trash2 size={13} /> <span>Delete</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminNotesPage;

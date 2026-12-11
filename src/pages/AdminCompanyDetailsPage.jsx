import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';
import DeleteConfirmModal from '../components/DeleteConfirmModal';
import {
  Building2,
  ArrowLeft,
  Edit3,
  Phone,
  Mail,
  Hash,
  Globe,
  MapPin,
  CreditCard,
  Briefcase,
  Users,
  History,
  PlusCircle,
  UserCheck,
  Loader2,
  AlertCircle,
  Eye,
  Trash2,
  CheckCircle2,
  StickyNote,
  Lock,
  Pin,
  Clock,
  User,
  Edit2,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  ChevronsDown,
  ChevronsUp,
  ShieldCheck,
  AlertTriangle,
  FileText,
  Receipt,
  Inbox,
  UploadCloud
} from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import AdminAccountEditModal from '../components/AdminAccountEditModal';
import EditCustomerModal from '../components/EditCustomerModal';
import AdminAccountDetailsModal from '../components/AdminAccountDetailsModal';
import InternalNoteModal from '../components/InternalNoteModal';
import AdminDocumentUploadModal from '../components/AdminDocumentUploadModal';
import GradientIcon from '../components/GradientIcon';
import '../styles/AdminCompanyDetails.css';
import '../styles/AdminNotes.css';

const AdminCompanyDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [company, setCompany] = useState(null);
  const [contacts, setContacts] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Chronological Account Activity History State
  const [activities, setActivities] = useState([]);
  const [activitiesLoading, setActivitiesLoading] = useState(false);
  const [activityFilter, setActivityFilter] = useState('All');
  const [activeHistoryTab, setActiveHistoryTab] = useState('timeline'); // 'timeline' or 'fieldAudit'

  // Private Internal Notes State
  const [companyNotes, setCompanyNotes] = useState([]);
  const [notesLoading, setNotesLoading] = useState(false);
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [expandedAmendments, setExpandedAmendments] = useState({});
  const [expandedNotes, setExpandedNotes] = useState({});

  const sortedCompanyNotes = [...companyNotes].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const allCompanyNotesExpanded = sortedCompanyNotes.length > 0 && sortedCompanyNotes.every(n => !!expandedNotes[n._id]);
  const toggleNote = (noteId) => setExpandedNotes(prev => ({ ...prev, [noteId]: !prev[noteId] }));
  const toggleAllNotes = () => {
    if (allCompanyNotesExpanded) {
      setExpandedNotes({});
    } else {
      const next = {};
      sortedCompanyNotes.forEach(n => { next[n._id] = true; });
      setExpandedNotes(next);
    }
  };

  // Documents State
  const [companyDocs, setCompanyDocs] = useState([]);
  const [docsLoading, setDocsLoading] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);

  // Modals
  const [showEditModal, setShowEditModal] = useState(false);
  const [showCustomerEditModal, setShowCustomerEditModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [editingContactTarget, setEditingContactTarget] = useState(null);
  const [showBillingModal, setShowBillingModal] = useState(false);
  const [billingForm, setBillingForm] = useState({ monthlyAmount: '', billingDate: '', dueDate: '', creditPeriod: '' });
  const [billingSaving, setBillingSaving] = useState(false);
  const [companySectionExpanded, setCompanySectionExpanded] = useState(false);

  // Add Contact Form State
  const [showAddContact, setShowAddContact] = useState(false);
  const [newContact, setNewContact] = useState({
    name: '',
    email: '',
    phone: '',
    jobTitle: '',
    department: '',
    role: 'customer_user',
    isBillingContact: false,
    isPrimaryContact: false,
    isAuthorizedSignatory: false
  });
  const [contactSubmitting, setContactSubmitting] = useState(false);
  const [contactError, setContactError] = useState(null);
  const [contactToDelete, setContactToDelete] = useState(null);

  const fetchActivities = async () => {
    if (!id) return;
    try {
      setActivitiesLoading(true);
      const res = await api.get(`/activities?companyId=${id}`);
      if (res.data.success) {
        setActivities(res.data.activities || []);
      }
    } catch (e) {
      console.error('Failed to load activity logs:', e);
    } finally {
      setActivitiesLoading(false);
    }
  };

  const fetchCompanyNotes = async () => {
    if (!id) return;
    try {
      setNotesLoading(true);
      const res = await api.get(`/internal-notes?companyId=${id}`);
      if (res.data.success) {
        setCompanyNotes(res.data.notes || []);
      }
    } catch (e) {
      console.error('Failed to load internal notes:', e);
    } finally {
      setNotesLoading(false);
    }
  };

  const fetchCompanyDetails = async () => {
    if (!id) return;
    try {
      setLoading(true);
      setError(null);

      try {
        const res = await api.get(`/admin/companies/${id}`);
        if (res.data.success) {
          setCompany(res.data.company);
          setContacts(res.data.contacts || []);
          setStats(res.data.stats || null);
          return;
        }
      } catch (adminErr) {
        if (adminErr.response?.status === 404) {
          const fallbackRes = await api.get(`/companies/${id}`);
          if (fallbackRes.data.success) {
            setCompany(fallbackRes.data.company);
            setContacts(fallbackRes.data.contacts || []);
            return;
          }
        }
        throw adminErr;
      }
    } catch (err) {
      console.error('Failed to load company details:', err);
      setError(err.response?.data?.message || 'Failed to retrieve company account.');
    } finally {
      setLoading(false);
    }
  };

  const fetchCompanyDocs = async () => {
    if (!id) return;
    try {
      setDocsLoading(true);
      const res = await api.get(`/documents?companyId=${id}`);
      if (res.data.success) setCompanyDocs(res.data.documents || []);
    } catch (e) {
      console.error('Failed to load documents:', e);
    } finally {
      setDocsLoading(false);
    }
  };

  const handleViewDoc = async (doc) => {
    try {
      const res = await api.get(`/documents/${doc._id}/download`, { responseType: 'blob' });
      const contentType = res.headers?.['content-type'] || '';
      if (contentType.includes('application/json')) {
        const json = JSON.parse(await res.data.text());
        if (json.success && json.presignedUrl) {
          window.open(json.presignedUrl, '_blank', 'noopener,noreferrer');
          return;
        }
        toast.error(json.message || 'Could not open document.');
        return;
      }
      const mimeType = doc.mimeType || contentType || 'application/octet-stream';
      const blob = new Blob([res.data], { type: mimeType });
      const blobUrl = URL.createObjectURL(blob);
      window.open(blobUrl, '_blank', 'noopener,noreferrer');
      setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
    } catch (e) {
      toast.error('Could not open document: ' + (e.response?.data?.message || e.message));
    }
  };

  useEffect(() => {
    fetchCompanyDetails();
    fetchCompanyNotes();
    fetchCompanyDocs();
    fetchActivities();
  }, [id]);

  const getActivityBadgeInfo = (actionType) => {
    switch (actionType) {
      case 'DOCUMENT_UPLOADED':
      case 'DOCUMENT_STATUS_CHANGED':
        return {
          icon: <FileText size={12} />,
          badgeClass: 'badge-act-doc',
          markerClass: 'marker-doc',
          label: 'Document Uploaded'
        };
      case 'CUSTOMER_FILE_RECEIVED':
      case 'FILE_SCAN_COMPLETED':
        return {
          icon: <Inbox size={12} />,
          badgeClass: 'badge-act-file',
          markerClass: 'marker-file',
          label: 'Customer File Received'
        };
      case 'INVOICE_ADDED':
      case 'INVOICE_STATUS_UPDATED':
      case 'INVOICE_UPDATED':
        return {
          icon: <Receipt size={12} />,
          badgeClass: 'badge-act-invoice',
          markerClass: 'marker-invoice',
          label: 'Invoice Added'
        };
      case 'CONTACT_INFO_CHANGED':
        return {
          icon: <Building2 size={12} />,
          badgeClass: 'badge-act-contact',
          markerClass: 'marker-contact',
          label: 'Contact Info Changed'
        };
      case 'INTERNAL_NOTE_ADDED':
      case 'INTERNAL_NOTE_AMENDED':
      case 'INTERNAL_NOTE_DELETED':
        return {
          icon: <StickyNote size={12} />,
          badgeClass: 'badge-act-note',
          markerClass: 'marker-note',
          label: 'Internal Note Added'
        };
      case 'USER_CREATED':
      case 'USER_UPDATED':
        return {
          icon: <User size={12} />,
          badgeClass: 'badge-act-user',
          markerClass: 'marker-user',
          label: 'Customer User Created/Amended'
        };
      default:
        return {
          icon: <History size={12} />,
          badgeClass: 'badge-act-general',
          markerClass: 'marker-doc',
          label: actionType ? actionType.replace(/_/g, ' ') : 'Account Activity'
        };
    }
  };

  const filteredActivities = activities.filter((act) => {
    if (activityFilter === 'All') return true;
    if (activityFilter === 'Documents') {
      return act.actionType === 'DOCUMENT_UPLOADED' || act.actionType === 'DOCUMENT_STATUS_CHANGED' || act.actionType === 'DOCUMENT_DELETED';
    }
    if (activityFilter === 'Files') {
      return act.actionType === 'CUSTOMER_FILE_RECEIVED' || act.actionType === 'FILE_SCAN_COMPLETED' || act.actionType === 'FILE_DELETED';
    }
    if (activityFilter === 'Invoices') {
      return act.actionType === 'INVOICE_ADDED' || act.actionType === 'INVOICE_STATUS_UPDATED' || act.actionType === 'INVOICE_UPDATED' || act.actionType === 'INVOICE_DELETED';
    }
    if (activityFilter === 'Contact') {
      return act.actionType === 'CONTACT_INFO_CHANGED';
    }
    if (activityFilter === 'Notes') {
      return act.actionType === 'INTERNAL_NOTE_ADDED' || act.actionType === 'INTERNAL_NOTE_AMENDED' || act.actionType === 'INTERNAL_NOTE_DELETED';
    }
    if (activityFilter === 'Users') {
      return act.actionType === 'USER_CREATED' || act.actionType === 'USER_UPDATED';
    }
    return true;
  });

  const handleSetStatus = async (newStatus) => {
    if (!company) return;
    try {
      const res = await api.patch(`/admin/companies/${company._id}/status`, { status: newStatus });
      if (res.data.success) {
        setCompany((prev) => ({ ...prev, accountStatus: newStatus }));
        fetchActivities();
      }
    } catch (err) {
      console.error('Failed to update status:', err);
    }
  };

  const handleCreateNote = () => {
    setEditingNote(null);
    setShowNoteModal(true);
  };

  const handleEditNote = (note) => {
    setEditingNote(note);
    setShowNoteModal(true);
  };

  const handleDeleteNote = async (noteId, noteTitle) => {
    if (!window.confirm(`Permanently delete private note "${noteTitle}"?\n\nThis action cannot be undone.`)) {
      return;
    }
    try {
      const res = await api.delete(`/internal-notes/${noteId}`);
      if (res.data.success) {
        toast.success(`Note "${noteTitle}" deleted permanently.`);

        fetchCompanyNotes();
        fetchActivities();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete note.');
    }
  };

  const toggleAmendments = (noteId) => {
    setExpandedAmendments((prev) => ({
      ...prev,
      [noteId]: !prev[noteId]
    }));
  };

  const openBillingModal = () => {
    setBillingForm({
      monthlyAmount: company?.billingSummary?.monthlyAmount ?? '',
      billingDate: company?.billingSummary?.billingDate || '',
      dueDate: company?.billingSummary?.dueDate || '',
      creditPeriod: company?.billingSummary?.creditPeriod || '',
    });
    setShowBillingModal(true);
  };

  const handleSaveBillingSummary = async (e) => {
    e.preventDefault();
    setBillingSaving(true);
    try {
      const res = await api.put(`/admin/companies/${company._id}`, {
        monthlyAmount: Number(billingForm.monthlyAmount) || 0,
        billingDate: billingForm.billingDate,
        dueDate: billingForm.dueDate,
        creditPeriod: billingForm.creditPeriod,
      });
      if (res.data.success) {
        if (res.data.company) setCompany(res.data.company);
        setShowBillingModal(false);
        toast.success('Billing summary updated successfully.');
        fetchCompanyDetails();
        fetchActivities();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update billing summary.');
    } finally {
      setBillingSaving(false);
    }
  };

  const handleAddContactSubmit = async (e) => {
    e.preventDefault();
    setContactSubmitting(true);
    setContactError(null);

    try {
      const res = await api.post(`/companies/${id}/contacts`, newContact);
      if (res.data.success) {
        setShowAddContact(false);
        setNewContact({
          name: '',
          email: '',
          phone: '',
          jobTitle: '',
          department: '',
          role: 'customer_user',
          isBillingContact: false,
          isPrimaryContact: false,
          isAuthorizedSignatory: false
        });
        fetchCompanyDetails();
        fetchActivities();
      }
    } catch (err) {
      setContactError(err.response?.data?.message || 'Failed to add contact.');
    } finally {
      setContactSubmitting(false);
    }
  };

  const handleDeleteAssignedContact = async () => {
    if (!contactToDelete?._id || !company?._id) return;
    try {
      await api.delete(`/companies/${company._id}/contacts/${contactToDelete._id}`);
      setContacts(prev => prev.filter(c => String(c._id) !== String(contactToDelete._id)));
      toast.success(`Contact "${contactToDelete.name}" deleted.`);
      setContactToDelete(null);
      fetchCompanyDetails();
      fetchActivities();
    } catch (err) {
      setContactToDelete(null);
      toast.error(err.response?.data?.message || 'Failed to delete contact.');
    }
  };

  if (loading) {
    return (
      <div className="admin-details-viewport admin-details-loading">
        <Loader2 size={28} className="spin-icon admin-details-loading-icon" />
        <div className="admin-details-loading-text">Loading customer account profile...</div>
      </div>
    );
  }

  if (error && !company) {
    return (
      <div className="admin-details-viewport">
        <button className="admin-back-btn" onClick={() => navigate('/admin/companies')}>
          <ArrowLeft size={16} />
          <span>Back to Customer Accounts</span>
        </button>
        <div className="scan-progress-banner admin-feedback-banner-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      </div>
    );
  }

  const isActive = company?.accountStatus === 'Active';

  return (
    <div className="admin-details-viewport">

      {/* Back Button */}
      <div className="acd-page-heading">
        <button className="acd-back-link" onClick={() => navigate('/admin/companies')}>
          <ArrowLeft size={14} />
          <span>Customer Accounts</span>
        </button>
        <span className="acd-breadcrumb-sep">›</span>
        <span className="acd-breadcrumb-current capitalize-first">{company?.companyName || contacts.find(c => c.isPrimaryContact)?.name || '—'}</span>
      </div>

      {/* New Profile Layout */}
      {/* Company Details Card (Table + Collapsible Billing Summary & Assigned Contacts) */}
      <div className="acd-card acd-company-card">
        <div className="acd-card-header acd-card-header-compact">
          <div className="acd-card-title">
            <GradientIcon icon={Building2} size={16} />
            <span>Company Details</span>
          </div>
          <span className={`acd-status-badge ${company?.accountStatus === 'Active' ? 'acd-status-active' : 'acd-status-inactive'}`}>
            {company?.accountStatus}
          </span>
        </div>

        <div className="table-responsive acd-table-wrap">
          <table className="vopro-table-compact acd-table">
            <thead>
              <tr>
                <th className="acd-th-company">Company Name</th>
                <th>Main Email</th>
                <th>Company Address</th>
                <th>Telephone</th>
                <th>Website</th>
                <th>GSTIN</th>
                <th className="acd-th-actions">More</th>
              </tr>
            </thead>
            <tbody>
              <tr
                className="acd-row-clickable"
                onClick={() => setCompanySectionExpanded(prev => !prev)}
              >
                <td className="acd-td-company">
                  {company?.companyName || '—'}
                </td>
                <td className="acd-td-text acd-no-transform">
                  {company?.mainContactEmail || <span className="cd-empty">—</span>}
                </td>
                <td className="acd-td-text">
                  {[company?.address?.street, company?.address?.city, company?.address?.state, company?.address?.postalCode, company?.address?.country].filter(Boolean).join(', ') || <span className="cd-empty">—</span>}
                </td>
                <td className="acd-td-text">
                  {company?.phone || <span className="cd-empty">—</span>}
                </td>
                <td className="acd-td-website" onClick={(e) => e.stopPropagation()}>
                  {company?.website
                    ? <a href={company.website} target="_blank" rel="noreferrer" className="admin-website-link acd-no-transform">{company.website}</a>
                    : <span className="cd-empty">—</span>}
                </td>
                <td className="acd-mono acd-td-mono">
                  {company?.gstin || company?.vatNumber || <span className="cd-empty">—</span>}
                </td>
                <td className="acd-td-right">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm acd-more-btn"
                    onClick={(e) => { e.stopPropagation(); setCompanySectionExpanded(prev => !prev); }}
                  >
                    {companySectionExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {companySectionExpanded && (
          <div className="acd-expanded-section">

            {/* Billing Summary */}
            <div>
              <div className="acd-billing-grid">
                <div className="acd-billing-stat-card acd-billing-stat-primary">
                  <div className="acd-billing-stat-icon acd-billing-icon-purple">
                    <CreditCard size={14} />
                  </div>
                  <div className="acd-billing-stat-body">
                    <div className="acd-billing-stat-label">
                      Billing / Month
                    </div>
                    <div className="acd-billing-stat-amount">
                      ₹{Number(company?.billingSummary?.monthlyAmount || 0).toFixed(2)}
                    </div>
                  </div>
                </div>

                <div className="acd-billing-stat-card">
                  <div className="acd-billing-stat-icon acd-billing-icon-cyan">
                    <Clock size={14} />
                  </div>
                  <div className="acd-billing-stat-body">
                    <div className="acd-billing-stat-label">
                      Billing Date
                    </div>
                    <div className="acd-billing-stat-val">
                      {company?.billingSummary?.billingDate || <span className="cd-empty">Not set</span>}
                    </div>
                  </div>
                </div>

                <div className="acd-billing-stat-card">
                  <div className="acd-billing-stat-icon acd-billing-icon-orange">
                    <AlertCircle size={14} />
                  </div>
                  <div className="acd-billing-stat-body">
                    <div className="acd-billing-stat-label">
                      Due Date
                    </div>
                    <div className="acd-billing-stat-val">
                      {company?.billingSummary?.dueDate || <span className="cd-empty">Not set</span>}
                    </div>
                  </div>
                </div>

                <div className="acd-billing-stat-card">
                  <div className="acd-billing-stat-icon acd-billing-icon-green">
                    <ShieldCheck size={14} />
                  </div>
                  <div className="acd-billing-stat-body">
                    <div className="acd-billing-stat-label">
                      Credit Period
                    </div>
                    <div className="acd-billing-stat-val">
                      {company?.billingSummary?.creditPeriod || <span className="cd-empty">Not set</span>}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Assigned Contacts */}
            <div className="acd-assigned-contacts-block">
              <div className="acd-card-header acd-card-header-compact">
                <div className="acd-card-title">
                  <GradientIcon icon={Users} size={16} />
                  <span>Assigned Contacts ({contacts.filter(c => !c.isPrimaryContact).length})</span>
                </div>
                <button
                  type="button"
                  className="btn btn-primary btn-sm acd-btn-inline"
                  onClick={() => { setEditingContactTarget(null); setShowDetailsModal(true); }}
                >
                  <PlusCircle size={13} />
                  <span>Add Contact</span>
                </button>
              </div>

              {contacts.filter(c => !c.isPrimaryContact).length === 0 ? (
                <div className="cd-empty-state">No contacts assigned to this company yet</div>
              ) : (
                <div className="table-responsive acd-table-wrap">
                  <table className="vopro-table-compact acd-table">
                    <thead>
                      <tr>
                        <th className="acd-th-index">#</th>
                        <th>Name</th>
                        <th>Position</th>
                        <th>Email</th>
                        <th>Telephone</th>
                        <th>Mobile</th>
                        <th className="acd-th-actions">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {contacts.filter(c => !c.isPrimaryContact).map((c, idx) => (
                        <tr
                          key={c._id}
                          className="acd-row-clickable"
                          onClick={() => { setEditingContactTarget(c); setShowDetailsModal(true); }}
                        >
                          <td className="acd-td-index">{idx + 1}</td>
                          <td className="capitalize-first acd-td-name">{c.name}</td>
                          <td>
                            {c.jobTitle
                              ? <span className="acd-job-badge">{c.jobTitle}</span>
                              : <span className="cd-empty">—</span>}
                          </td>
                          <td className="acd-td-text">{c.email}</td>
                          <td className="acd-td-text">{c.phone || <span className="cd-empty">—</span>}</td>
                          <td className="acd-td-text">{c.mobile || <span className="cd-empty">—</span>}</td>
                          <td className="acd-td-right" onClick={(e) => e.stopPropagation()}>
                            <div className="acd-contact-actions">
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm acd-contact-action-btn"
                                title="Open / Edit Contact"
                                onClick={() => { setEditingContactTarget(c); setShowDetailsModal(true); }}
                              >
                                <Edit2 size={12} className="acd-icon-purple" />
                              </button>
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm acd-contact-action-btn acd-contact-delete-btn"
                                title="Delete Contact"
                                onClick={() => setContactToDelete(c)}
                              >
                                <Trash2 size={12} className="acd-icon-danger" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Internal Notes Section */}
      <div className="acd-card acd-notes-section">
        <div className="acd-card-header">
          <div className="acd-card-title">
            <StickyNote size={15} color="#FF6633" />
            <span>Internal Notes</span>
            {companyNotes.length > 0 && (
              <span className="acd-notes-count">{companyNotes.length}</span>
            )}
          </div>
          {sortedCompanyNotes.length > 0 && (
            <button
              type="button"
              className="btn btn-secondary btn-sm acd-btn-inline"
              onClick={toggleAllNotes}
            >
              {allCompanyNotesExpanded ? <ChevronsUp size={13} /> : <ChevronsDown size={13} />}
              <span>{allCompanyNotesExpanded ? 'Collapse All' : 'Expand All'}</span>
            </button>
          )}
        </div>

        {notesLoading ? (
          <div className="admin-notes-loading">
            <div className="admin-notes-loading-inner">
              <Loader2 size={16} className="spin-icon" color="#6D2CF9" />
              <span>Loading notes...</span>
            </div>
          </div>
        ) : companyNotes.length === 0 ? (
          <div className="admin-notes-empty">
            <StickyNote size={28} color="#FF6633" className="admin-notes-empty-icon acd-notes-empty-icon" />
            <div className="admin-notes-empty-title">No internal notes yet</div>
            <div className="admin-notes-empty-desc">Notes added from Internal Notes page will appear here.</div>
          </div>
        ) : (
          <div className="notes-list">
            {sortedCompanyNotes.map(note => {
              const hasAmendments = note.amendments?.length > 0;
              const isExpanded = !!expandedAmendments[note._id];
              const isNoteExpanded = !!expandedNotes[note._id];
              const author = note.author?.name || note.authorName || 'VoPro Staff';
              return (
                <div key={note._id} className={`note-item ${note.pinned ? 'note-item-pinned' : ''}`}>
                  <div className="note-collapse-header" onClick={() => toggleNote(note._id)}>
                    <div className="note-collapse-left">
                      {isNoteExpanded
                        ? <ChevronDown size={15} color="#6D2CF9" className="acd-icon-shrink0" />
                        : <ChevronRight size={15} color="#64748B" className="acd-icon-shrink0" />
                      }
                      {note.pinned && <Pin size={12} color="#FF6633" className="acd-icon-shrink0" />}
                      <span className="note-item-title acd-note-title">{note.title}</span>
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
                        onClick={() => handleEditNote(note)}>
                        <Edit2 size={12} className="acd-icon-purple" />
                      </button>
                      <button className="btn btn-secondary btn-sm note-action-btn note-delete-btn"
                        onClick={() => handleDeleteNote(note._id, note.title)}>
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                  {isNoteExpanded && (
                    <div className="note-item-body">
                      <div className="note-item-content">{note.content}</div>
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
                          <button className="note-amendments-btn" onClick={() => toggleAmendments(note._id)}>
                            <History size={11} />
                            <span>{note.amendments.length} Amendment{note.amendments.length > 1 ? 's' : ''}</span>
                            {isExpanded ? <ChevronUp size={11} /> : <ChevronDown size={11} />}
                          </button>
                        )}
                      </div>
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
      </div>

      {/* Documents + Activity — one row */}
      <div className="acd-cards-row">
        <div className="acd-card acd-docs-card">
          <div className="acd-card-header">
            <div className="acd-card-title">
              <FileText size={15} color="#0891B2" />
              <span>Documents</span>
              {companyDocs.length > 0 && (
                <span className="acd-notes-count acd-count-cyan">
                  {companyDocs.length}
                </span>
              )}
            </div>
          </div>

          {docsLoading ? (
            <div className="admin-notes-loading">
              <div className="admin-notes-loading-inner">
                <Loader2 size={16} className="spin-icon" color="#0891B2" />
                <span>Loading documents...</span>
              </div>
            </div>
          ) : companyDocs.length === 0 ? (
            <div className="admin-notes-empty">
              <FileText size={28} color="#0891B2" className="acd-empty-section-icon" />
              <div className="admin-notes-empty-title">No documents yet</div>
              <div className="admin-notes-empty-desc">Upload contracts, SLAs or compliance files.</div>
            </div>
          ) : (
            <div className="acd-notes-grid">
              {companyDocs.map(doc => (
                <div key={doc._id} className="acd-doc-item">
                  <div className="acd-doc-icon-box">
                    <FileText size={14} />
                  </div>
                  <div className="acd-doc-info">
                    <div className="acd-doc-title">
                      {doc.title}
                    </div>
                    <div className="acd-doc-meta">
                      <span className="acd-doc-category-badge">
                        {doc.category}
                      </span>
                      <span className="acd-doc-date">
                        {new Date(doc.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleViewDoc(doc)}
                    title="View Document"
                    className="acd-doc-view-btn">
                    <Eye size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Activity Section */}
        <div className="acd-card acd-activity-section">
          <div className="acd-card-header">
            <div className="acd-card-title">
              <History size={15} color="#6D2CF9" />
              <span>Recent Activity</span>
              {activities.length > 0 && (
                <span className="acd-notes-count acd-count-purple">
                  {activities.length}
                </span>
              )}
            </div>
          </div>

          {activitiesLoading ? (
            <div className="admin-notes-loading">
              <div className="admin-notes-loading-inner">
                <Loader2 size={16} className="spin-icon" color="#6D2CF9" />
                <span>Loading activity...</span>
              </div>
            </div>
          ) : activities.length === 0 ? (
            <div className="admin-notes-empty">
              <History size={28} color="#6D2CF9" className="acd-empty-section-icon" />
              <div className="admin-notes-empty-title">No activity yet</div>
            </div>
          ) : (
            <div className="acd-activity-list acd-activity-list-scroll">
              {activities.slice(0, 10).map((act, i) => {
                const info = getActivityBadgeInfo(act.actionType);
                return (
                  <div key={act._id || i} className="acd-activity-item">
                    <div className={`acd-activity-dot ${info.markerClass}`}>{info.icon}</div>
                    <div className="acd-activity-body">
                      <div className="acd-activity-top">
                        <span className={`admin-timeline-badge ${info.badgeClass}`}>{info.label}</span>
                        <span className="acd-activity-time">
                          <Clock size={10} />
                          {new Date(act.createdAt).toLocaleString()}
                        </span>
                      </div>
                      {act.description && (
                        <div className="acd-activity-desc">{act.description}</div>
                      )}
                      {act.performedBy?.name && (
                        <div className="acd-activity-actor">
                          <User size={10} color="#6D2CF9" />
                          <span>{act.performedBy.name}</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div> {/* end acd-cards-row documents+activity */}

      {/* Upload Document Modal */}
      {showUploadModal && (
        <AdminDocumentUploadModal
          companies={[company]}
          defaultCompanyId={company?._id}
          onClose={() => setShowUploadModal(false)}
          onSuccess={() => { setShowUploadModal(false); fetchCompanyDocs(); toast.success('Document uploaded successfully.'); }}
        />
      )}

      {/* Internal Note Modal */}
      {showNoteModal && (
        <InternalNoteModal
          companyId={company?._id}
          note={editingNote}
          onClose={() => setShowNoteModal(false)}
          onSuccess={(savedNote, msg) => {
            fetchCompanyNotes();
            fetchActivities();
            toast.success(msg || 'Private internal note saved.');
          }}
        />
      )}

      {/* Edit Customer (primary user) Modal */}
      {showCustomerEditModal && (
        <EditCustomerModal
          companyId={company?._id}
          company={company}
          onClose={() => setShowCustomerEditModal(false)}
          onSuccess={(updated) => {
            if (updated) setCompany(updated);
            fetchCompanyDetails();
            setShowCustomerEditModal(false);
            toast.success('Customer details updated successfully.');
          }}
        />
      )}

      {/* Edit Account Modal */}
      {showEditModal && (
        <AdminAccountEditModal
          companyId={company?._id}
          company={company}
          onClose={() => setShowEditModal(false)}
          onSuccess={(updated) => {
            setCompany(updated);
            fetchCompanyDetails();
            fetchActivities();
            toast.success('Account details updated successfully.');
          }}
        />
      )}

      {/* Assigned Contacts Modal */}
      {showDetailsModal && (
        <AdminAccountDetailsModal
          companyId={company?._id}
          company={company}
          initialContact={editingContactTarget}
          onClose={() => { setShowDetailsModal(false); setEditingContactTarget(null); }}
          onSuccess={(updated) => {
            if (updated) setCompany(updated);
            fetchCompanyDetails();
            fetchActivities();
            toast.success('Contact saved successfully.');
          }}
        />
      )}

      {/* Delete Assigned Contact Confirm Modal */}
      {contactToDelete && (
        <DeleteConfirmModal
          title="Delete Contact"
          subtitle="This contact will lose portal access"
          message="Are you sure you want to delete"
          itemName={contactToDelete.name}
          onConfirm={handleDeleteAssignedContact}
          onCancel={() => setContactToDelete(null)}
        />
      )}

      {/* Edit Billing Summary Modal */}
      {showBillingModal && (
        <div className="modal-overlay" onClick={() => setShowBillingModal(false)}>
          <div className="modal-content acd-billing-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="acd-billing-modal-title-group">
                <div className="modal-header-icon-box acd-billing-modal-icon">
                  <CreditCard size={17} />
                </div>
                <div>
                  <h3 className="acd-billing-modal-title">
                    Billing Summary
                  </h3>
                  <p className="acd-billing-modal-subtitle">
                    Set monthly billing amount, cycle dates &amp; credit period
                  </p>
                </div>
              </div>
              <button className="modal-close-btn" onClick={() => setShowBillingModal(false)}>×</button>
            </div>
            <form onSubmit={handleSaveBillingSummary}>
              <div className="modal-body">
                <div className="modal-grid-2col">
                  <div className="form-group">
                    <label className="form-label">Billing per Month (₹)</label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      className="form-input"
                      placeholder="e.g. 1500.00"
                      value={billingForm.monthlyAmount}
                      onChange={(e) => setBillingForm(p => ({ ...p, monthlyAmount: e.target.value }))}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Credit Period</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. 30 Days / Net 30"
                      value={billingForm.creditPeriod}
                      onChange={(e) => setBillingForm(p => ({ ...p, creditPeriod: e.target.value }))}
                    />
                  </div>
                </div>
                <div className="modal-grid-2col">
                  <div className="form-group acd-form-group-flush">
                    <label className="form-label">Billing Cycle (Billing Date)</label>
                    <input
                      type="date"
                      className="form-input"
                      value={billingForm.billingDate}
                      onChange={(e) => setBillingForm(p => ({ ...p, billingDate: e.target.value }))}
                    />
                  </div>
                  <div className="form-group acd-form-group-flush">
                    <label className="form-label">Due Date</label>
                    <input
                      type="date"
                      className="form-input"
                      value={billingForm.dueDate}
                      onChange={(e) => setBillingForm(p => ({ ...p, dueDate: e.target.value }))}
                    />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowBillingModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary btn-sm" disabled={billingSaving}>
                  {billingSaving ? <><Loader2 size={13} className="spin-icon" /><span>Saving...</span></> : <span>Save Billing Summary</span>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCompanyDetailsPage;



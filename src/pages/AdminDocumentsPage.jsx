import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';
import Pagination from '../components/Pagination';
import DeleteConfirmModal from '../components/DeleteConfirmModal';
import {
  FileText,
  Upload,
  Search,
  Download,
  Eye,
  EyeOff,
  Trash2,
  Edit3,
  Calendar,
  Filter,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Loader2,
  Building2,
  FileCheck,
  Shield,
  ShieldCheck,
  X,
  Lock,
  Layers,
  LayoutList
} from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import AdminDocumentUploadModal from '../components/AdminDocumentUploadModal';
import AdminDocumentEditModal from '../components/AdminDocumentEditModal';
import '../styles/AdminDashboard.css';
import '../styles/AdminDocuments.css';

const AdminDocumentsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const initialCompanyFilter = searchParams.get('companyId') || 'All';

  const [documents, setDocuments] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [companyFilter, setCompanyFilter] = useState(initialCompanyFilter);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [visibilityFilter, setVisibilityFilter] = useState('All');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [visibilityConfirmTarget, setVisibilityConfirmTarget] = useState(null);
  const [visibilityUpdating, setVisibilityUpdating] = useState(false);

  // Modals
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [preselectedCompanyId, setPreselectedCompanyId] = useState('');
  const [editingDoc, setEditingDoc] = useState(null);

  const [docPage, setDocPage] = useState(1);
  const DOC_PER_PAGE = 10;

  const fetchCompanies = async () => {
    try {
      const res = await api.get('/admin/companies');
      if (res.data.success) {
        setCompanies(res.data.companies || []);
      }
    } catch (err) {
      console.error('Failed to load companies:', err);
    }
  };

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      let url = '/documents?';
      if (companyFilter && companyFilter !== 'All') {
        url += `companyId=${companyFilter}&`;
      }
      if (categoryFilter && categoryFilter !== 'All') {
        url += `category=${categoryFilter}&`;
      }
      if (statusFilter && statusFilter !== 'All') {
        url += `status=${statusFilter}&`;
      }
      const res = await api.get(url);
      if (res.data.success) {
        setDocuments(res.data.documents || []);
      }
    } catch (err) {
      console.error('Failed to load documents:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  useEffect(() => {
    fetchDocuments();
  }, [companyFilter, categoryFilter, statusFilter]);

  const executeToggleVisibility = async (docId, currentTitle) => {
    try {
      setVisibilityUpdating(true);
      const res = await api.patch(`/documents/${docId}/visibility`);
      if (res.data.success) {
        const isNowVisible = res.data.visibleToCustomer;
        setDocuments((prev) =>
          prev.map((d) =>
            d._id === docId ? { ...d, visibleToCustomer: isNowVisible } : d
          )
        );
        toast.success(
          isNowVisible
            ? `'${currentTitle}' is now Visible to Customer in their portal.`
            : `'${currentTitle}' is now Hidden from Customer.`
        );
      }
    } catch (err) {
      toast.error('Failed to toggle visibility.');
      console.error('Failed to toggle visibility:', err);
    } finally {
      setVisibilityUpdating(false);
      setVisibilityConfirmTarget(null);
    }
  };

  const handleToggleVisibility = (docId, currentTitle, currentIsVisible) => {
    if (!currentIsVisible) {
      setVisibilityConfirmTarget({ id: docId, title: currentTitle });
      return;
    }
    executeToggleVisibility(docId, currentTitle);
  };

  const handleDeleteDocument = (docId, title) => {
    setDeleteTarget({ id: docId, title });
  };

  const confirmDeleteDocument = async () => {
    if (!deleteTarget) return;
    try {
      const res = await api.delete(`/documents/${deleteTarget.id}`);
      if (res.data.success) {
        setDocuments(prev => prev.filter(d => d._id !== deleteTarget.id));
        toast.success(`Document '${deleteTarget.title}' successfully deleted.`);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete document.');
    } finally {
      setDeleteTarget(null);
    }
  };

  const handleDownload = async (doc) => {
    try {
      const res = await api.get(`/documents/${doc._id}/download`, { responseType: 'blob' });
      const contentType = res.headers?.['content-type'] || '';
      if (contentType.includes('application/json')) {
        const json = JSON.parse(await res.data.text());
        if (json.success && json.presignedUrl) {
          window.open(json.presignedUrl, '_blank');
          return;
        }
        toast.error(json.message || 'Could not generate download link.');
        return;
      }
      const blobUrl = URL.createObjectURL(res.data);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = doc.originalName || doc.title || 'document';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
    } catch (err) {
      toast.error('Download failed: ' + (err.response?.data?.message || err.message));
    }
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return '145 KB';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  // Client-side filtering including visibility filter
  const filtered = documents.filter((d) => {
    // Visibility filter
    if (visibilityFilter === 'Visible' && !d.visibleToCustomer) return false;
    if (visibilityFilter === 'Hidden' && d.visibleToCustomer) return false;

    // Search term
    if (!searchTerm.trim()) return true;
    const s = searchTerm.toLowerCase();
    const titleMatch = d.title?.toLowerCase().includes(s);
    const companyMatch =
      d.company?.primaryUserName?.toLowerCase().includes(s) ||
      d.company?.companyName?.toLowerCase().includes(s) ||
      d.company?.accountNumber?.toLowerCase().includes(s);
    const fileMatch = d.originalName?.toLowerCase().includes(s);
    const catMatch = d.category?.toLowerCase().includes(s);
    return titleMatch || companyMatch || fileMatch || catMatch;
  });

  // Calculate metrics
  const totalDocs = documents.length;
  const agreementCount = documents.filter((d) => d.category === 'Agreement' || d.category === 'SLA').length;
  const visibleCount = documents.filter((d) => d.visibleToCustomer).length;
  const hiddenCount = documents.filter((d) => !d.visibleToCustomer).length;

  const docTotalPages = Math.ceil(filtered.length / DOC_PER_PAGE);
  const paginatedDocs = filtered.slice((docPage - 1) * DOC_PER_PAGE, docPage * DOC_PER_PAGE);

  return (
    <div className="page-container">
      {/* Top Header Row */}
      <div className="admin-docs-header-bar">
        <div>
          <div className="admdoc-title-row">
            <h1 className="admdoc-page-title">
              Customer Documents & Agreements
            </h1>
            <span className="admdoc-count-pill">
              {totalDocs} Documents
            </span>
          </div>
          <p className="admdoc-page-subtitle">
            Upload contracts, SLAs, amendments and control customer visibility in their portal.
          </p>
        </div>

        <button
          className="btn btn-primary btn-sm"
          onClick={() => {
            setPreselectedCompanyId(companyFilter !== 'All' ? companyFilter : '');
            setShowUploadModal(true);
          }}
        >
          <Upload size={14} />
          <span>Upload Customer Document</span>
        </button>
      </div>

      {/* Top Stat Cards Grid */}
      <div className="admin-docs-stat-grid">
        <div className="admin-doc-stat-card">
          <div className="doc-stat-icon-wrapper doc-stat-icon-purple">
            <FileText size={20} />
          </div>
          <div>
            <div className="admdoc-stat-val">
              {totalDocs}
            </div>
            <div className="admdoc-stat-label">
              Total Uploaded
            </div>
          </div>
        </div>

        <div className="admin-doc-stat-card">
          <div className="doc-stat-icon-wrapper doc-stat-icon-cyan">
            <FileCheck size={20} />
          </div>
          <div>
            <div className="admdoc-stat-val">
              {agreementCount}
            </div>
            <div className="admdoc-stat-label">
              Agreements & SLAs
            </div>
          </div>
        </div>

        <div className="admin-doc-stat-card">
          <div className="doc-stat-icon-wrapper doc-stat-icon-mint">
            <Eye size={20} />
          </div>
          <div>
            <div className="admdoc-stat-val admdoc-stat-val-mint">
              {visibleCount}
            </div>
            <div className="admdoc-stat-label">
              Visible to Customers
            </div>
          </div>
        </div>

        <div className="admin-doc-stat-card">
          <div className="doc-stat-icon-wrapper doc-stat-icon-peach">
            <EyeOff size={20} />
          </div>
          <div>
            <div className="admdoc-stat-val admdoc-stat-val-peach">
              {hiddenCount}
            </div>
            <div className="admdoc-stat-label">
              Hidden / Internal Only
            </div>
          </div>
        </div>
      </div>

      {/* Controls & Filter Row */}
      <div className="admin-docs-filter-row">
        <div className="admin-docs-filters-left">
          {/* Search Box */}
          <div className="admdoc-search-wrap">
            <Search size={13} className="admdoc-search-icon" />
            <input
              type="text"
              className="form-select admdoc-search-input"
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setDocPage(1); }}
            />
          </div>

          {/* Company Filter */}
          <select
            className="form-select admdoc-filter-select admdoc-filter-company"
            value={companyFilter}
            onChange={(e) => {
              setCompanyFilter(e.target.value);
              if (e.target.value === 'All') {
                searchParams.delete('companyId');
              } else {
                searchParams.set('companyId', e.target.value);
              }
              setSearchParams(searchParams);
            }}
          >
            <option value="All">All Companies</option>
            {companies.map((c) => (
              <option key={c._id} value={c._id}>
                {c.companyName || c.primaryUserName || c.billingContact?.name} ({c.accountNumber})
              </option>
            ))}
          </select>

          {/* Category Filter */}
          <select
            className="form-select admdoc-filter-select admdoc-filter-category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="All">All Categories</option>
            <option value="Agreement">Agreements</option>
            <option value="SLA">SLAs</option>
            <option value="Amendment">Amendments</option>
            <option value="Compliance">Compliance</option>
            <option value="Supporting">Supporting</option>
            <option value="Other">Other</option>
          </select>

          {/* Status Filter */}
          <select
            className="form-select admdoc-filter-select admdoc-filter-status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Under Review">Under Review</option>
            <option value="Signed">Signed</option>
            <option value="Archived">Archived</option>
          </select>

          {/* Clear Filters if any applied */}
          {(companyFilter !== 'All' || categoryFilter !== 'All' || statusFilter !== 'All' || visibilityFilter !== 'All' || searchTerm) && (
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setCompanyFilter('All');
                setCategoryFilter('All');
                setStatusFilter('All');
                setVisibilityFilter('All');
                setSearchTerm('');
                searchParams.delete('companyId');
                setSearchParams(searchParams);
              }}
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Main Documents Management Table */}
      <div className="vopro-card">
        <div className="table-responsive">
          <table className="vopro-table-compact">
            <thead>
              <tr>
                <th className="admdoc-col-index">#</th>
                <th className="admdoc-col-title">Document / File Title</th>
                <th className="admdoc-col-company">Company</th>
                <th className="admdoc-col-category">Category</th>
                <th className="admdoc-col-fileinfo">File Info</th>
                <th className="admdoc-col-visibility">Customer Visibility</th>
                <th className="admdoc-col-actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="admdoc-table-empty">
                    <div className="admdoc-loading-inner">
                      <Loader2 size={16} className="spin-icon" />
                      <span>Loading customer documents and visibility settings...</span>
                    </div>
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="admdoc-table-empty">
                    No customer documents found matching current filters.
                  </td>
                </tr>
              ) : (
                paginatedDocs.map((doc, idx) => {
                  const catClass = `tag-${(doc.category || 'other').toLowerCase()}`;
                  const isVisible = !!doc.visibleToCustomer;
                  return (
                    <tr key={doc._id}>
                      <td className="admdoc-cell-index">
                        {(docPage - 1) * DOC_PER_PAGE + idx + 1}
                      </td>
                      <td>
                        <div className="admdoc-title-cell">
                          <FileText size={12} color="#6D2CF9" className="admdoc-file-icon" />
                          <div className="admdoc-title-inner">
                            <div className="admdoc-title-line">
                              <span className="capitalize-first admdoc-title-text">{doc.title}</span>
                              <span className="admdoc-version-badge">
                                v{doc.version || '1.0'}
                              </span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Customer Company */}
                      <td>
                        {doc.company ? (
                          <div
                            className="capitalize-first admdoc-company-link"
                            onClick={() => navigate(`/admin/companies/${doc.company._id || doc.company}`)}
                          >
                            {doc.company.companyName || doc.company.primaryUserName}
                          </div>
                        ) : (
                          <span className="admdoc-company-global">Global</span>
                        )}
                      </td>

                      {/* Category Badge */}
                      <td>
                        <span className={`category-tag-badge ${catClass}`}>
                          {doc.category}
                        </span>
                      </td>

                      {/* File Details */}
                      <td>
                        <div className="admdoc-file-name">
                          {doc.originalName || doc.fileName || 'document.pdf'}
                        </div>
                        <div className="admdoc-file-meta">
                          {formatFileSize(doc.fileSize)} • {new Date(doc.createdAt).toLocaleDateString()}
                        </div>
                      </td>

                      {/* Explicit Interactive Customer Visibility Toggle Switch */}
                      <td className="admdoc-cell-center">
                        <div
                          className={`visibility-switch-pill ${isVisible ? 'is-visible' : 'is-hidden'}`}
                          title={isVisible ? "Click to hide from customer portal" : "Click to publish to customer portal"}
                          onClick={() => handleToggleVisibility(doc._id, doc.title, isVisible)}
                        >
                          <div className="switch-slider-track">
                            <div className="switch-slider-thumb" />
                          </div>
                        </div>
                      </td>

                      {/* Actions: Download, Edit, Delete */}
                      <td className="admdoc-cell-right">
                        <div className="admdoc-actions-group">
                          <button
                            className="btn btn-secondary btn-sm admdoc-action-btn"
                            title="Download document file"
                            onClick={() => handleDownload(doc)}
                          >
                            <Download size={13} className="admdoc-action-icon-purple" />
                          </button>

                          <button
                            className="btn btn-secondary btn-sm admdoc-action-btn"
                            title="Edit metadata"
                            onClick={() => setEditingDoc(doc)}
                          >
                            <Edit3 size={13} className="admdoc-action-icon-purple" />
                          </button>

                          <button
                            className="btn btn-secondary btn-sm admdoc-action-btn admdoc-action-btn-danger"
                            title="Delete document"
                            onClick={() => handleDeleteDocument(doc._id, doc.title)}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        <Pagination
          currentPage={docPage}
          totalPages={docTotalPages}
          totalItems={filtered.length}
          itemsPerPage={DOC_PER_PAGE}
          onPageChange={(p) => setDocPage(p)}
        />
      </div>

      {/* Upload Document Modal */}
      {showUploadModal && (
        <AdminDocumentUploadModal
          companies={companies}
          defaultCompanyId={preselectedCompanyId || (companyFilter !== 'All' ? companyFilter : '')}
          onClose={() => {
            setShowUploadModal(false);
            setPreselectedCompanyId('');
          }}
          onSuccess={(newDoc) => {
            setShowUploadModal(false);
            setPreselectedCompanyId('');
            fetchDocuments();
            toast.success(`Document '${newDoc.title}' uploaded and published successfully.`);
          }}
        />
      )}

      {/* Edit Document Modal */}
      {editingDoc && (
        <AdminDocumentEditModal
          doc={editingDoc}
          onClose={() => setEditingDoc(null)}
          onSuccess={(updated) => {
            setEditingDoc(null);
            fetchDocuments();
            toast.success(`Document '${updated.title}' updated successfully.`);
          }}
        />
      )}

      {deleteTarget && (
        <DeleteConfirmModal
          title="Delete Document"
          subtitle="This action cannot be undone"
          message="Are you sure you want to delete"
          itemName={deleteTarget.title}
          onConfirm={confirmDeleteDocument}
          onCancel={() => setDeleteTarget(null)}
        />
      )}

      {/* Customer Visibility Warning Confirmation Modal */}
      {visibilityConfirmTarget && (
        <div
          className="admdoc-modal-overlay"
          onClick={() => !visibilityUpdating && setVisibilityConfirmTarget(null)}
        >
          <div
            className="admdoc-modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="admdoc-modal-header">
              <div className="admdoc-modal-header-left">
                <div className="admdoc-modal-icon-box">
                  <AlertTriangle size={15} />
                </div>
                <div>
                  <h3 className="admdoc-modal-title">
                    Publish to Customer Portal?
                  </h3>
                  <div className="admdoc-modal-subtitle">
                    This document will become visible to the customer
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="btn-close"
                onClick={() => setVisibilityConfirmTarget(null)}
                disabled={visibilityUpdating}
              >
                <X size={15} />
              </button>
            </div>

            {/* Body */}
            <div className="admdoc-modal-body">
              Are you sure you want to publish this document to the customer portal?
            </div>

            {/* Footer */}
            <div className="admdoc-modal-footer">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setVisibilityConfirmTarget(null)}
                disabled={visibilityUpdating}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => executeToggleVisibility(visibilityConfirmTarget.id, visibilityConfirmTarget.title)}
                disabled={visibilityUpdating}
              >
                {visibilityUpdating ? (
                  <>
                    <Loader2 size={13} className="spin-icon" />
                    <span>Publishing...</span>
                  </>
                ) : (
                  <>
                    <Eye size={13} />
                    <span>Confirm Publish</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDocumentsPage;

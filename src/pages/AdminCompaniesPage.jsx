import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import {
  Building2,
  PlusCircle,
  Search,
  X,
  Loader2,
  AlertCircle,
  Eye,
  EyeOff,
  Edit3,
  Trash2,
  History,
  StickyNote,
  UploadCloud,
  FileText
} from 'lucide-react';
import EditCustomerModal from '../components/EditCustomerModal';
import DeleteConfirmModal from '../components/DeleteConfirmModal';
import AdminDocumentUploadModal from '../components/AdminDocumentUploadModal';
import InternalNoteModal from '../components/InternalNoteModal';
import CompanyActivityModal from '../components/CompanyActivityModal';
import CompanyDocumentsModal from '../components/CompanyDocumentsModal';
import AdminAccountDetailsModal from '../components/AdminAccountDetailsModal';
import toast from 'react-hot-toast';
import AdminAccountEditModal from '../components/AdminAccountEditModal';
import Pagination from '../components/Pagination';
import '../styles/AdminDashboard.css';
import '../styles/AdminCompaniesPage.css';
import '../styles/Modals.css';

const AdminCompaniesPage = () => {
  const navigate = useNavigate();

  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Edit Modal State (Edit opens in modal)
  const [editingCompanyId, setEditingCompanyId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null); // { _id, companyName }

  // Upload Document Modal
  const [uploadDocCompany, setUploadDocCompany] = useState(null);
  // Note Modal
  const [noteCompany, setNoteCompany] = useState(null);
  // Activity Modal
  const [activityCompany, setActivityCompany] = useState(null);
  const [docsCompany, setDocsCompany] = useState(null);
  const [detailsCompany, setDetailsCompany] = useState(null);
  const [compPage, setCompPage] = useState(1);
  const COMP_PER_PAGE = 10;
  const showToast = (msg, type = 'success') => {
    if (type === 'delete' || type === 'error') toast.error(msg);
    else toast.success(msg);
  };
  const [formErrors, setFormErrors] = useState({});

  // Form state for creating new company
  const [companyName, setCompanyName] = useState('');
  const [companyStreet, setCompanyStreet] = useState('');
  const [companyCity, setCompanyCity] = useState('');
  const [companyState, setCompanyState] = useState('');
  const [companyPostalCode, setCompanyPostalCode] = useState('');
  const [companyCountry, setCompanyCountry] = useState('United Kingdom');
  const [companyWebsite, setCompanyWebsite] = useState('');
  const [companyPhone, setCompanyPhone] = useState('');
  const [companyEmail, setCompanyEmail] = useState('');
  const [companyGstin, setCompanyGstin] = useState('');
  const [monthlyAmount, setMonthlyAmount] = useState('');
  const [billingDate, setBillingDate] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [creditPeriod, setCreditPeriod] = useState('');
  const [contactStatus, setContactStatus] = useState('Active');
  const [createLoading, setCreateLoading] = useState(false);
  const [createError, setCreateError] = useState(null);

  const fetchCompanies = async () => {
    try {
      setLoading(true);
      const res = await api.get('/admin/companies');
      if (res.data.success) {
        setCompanies(res.data.companies || []);
      }
    } catch (err) {
      console.error('Failed to load companies:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  const handleCreateCompany = async (e) => {
    e.preventDefault();
    setCreateError(null);
    const errs = {};
    if (!companyName.trim() || companyName.trim().length < 2) errs.companyName = 'Company name must be at least 2 characters';
    if (!companyEmail.trim()) errs.companyEmail = 'Main email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(companyEmail.trim())) errs.companyEmail = 'Email is invalid';
    if (!companyPhone.trim()) errs.companyPhone = 'Telephone is required';
    else if (!/^[\d\s+\-()]{7,}$/.test(companyPhone.trim())) errs.companyPhone = 'Enter a valid telephone number (min 7 digits)';
    if (companyWebsite.trim() && !/^https?:\/\/[^\s$.?#].[^\s]*$/i.test(companyWebsite.trim())) {
      errs.companyWebsite = 'Enter a valid URL (include http:// or https://)';
    }
    setFormErrors(errs);
    if (Object.keys(errs).length > 0) return;
    setCreateLoading(true);
    try {
      const res = await api.post('/admin/companies', {
        companyName: companyName.trim(),
        street: companyStreet.trim(),
        city: companyCity.trim(),
        state: companyState.trim(),
        postalCode: companyPostalCode.trim(),
        country: companyCountry.trim(),
        website: companyWebsite.trim(),
        phone: companyPhone.trim(),
        mainContactEmail: companyEmail.trim(),
        gstin: companyGstin.trim(),
        accountStatus: contactStatus,
        monthlyAmount: Number(monthlyAmount) || 0,
        billingDate: billingDate.trim(),
        dueDate: dueDate.trim(),
        creditPeriod: creditPeriod.trim(),
      });

      if (res.data.success) {
        setShowCreateModal(false);
        setFormErrors({});
        setCompanyName('');
        setCompanyStreet('');
        setCompanyCity('');
        setCompanyState('');
        setCompanyPostalCode('');
        setCompanyCountry('United Kingdom');
        setCompanyWebsite('');
        setCompanyPhone('');
        setCompanyEmail('');
        setCompanyGstin('');
        setMonthlyAmount('');
        setBillingDate('');
        setDueDate('');
        setCreditPeriod('');
        setContactStatus('Active');
        fetchCompanies();
        showToast('Company account created successfully.');
      }
    } catch (err) {
      setCreateError(err.response?.data?.message || 'Failed to create company account.');
    } finally {
      setCreateLoading(false);
    }
  };

  const handleSetStatus = async (companyId, newStatus) => {
    try {
      const res = await api.patch(`/admin/companies/${companyId}/status`, { status: newStatus });
      if (res.data.success) {
        setCompanies(prev => prev.map(c =>
          c._id === companyId ? { ...c, accountStatus: newStatus } : c
        ));
      }
    } catch (err) {
      console.error('Failed to update status:', err);
    }
  };

  const handleDeleteCompany = (companyId, companyName) => {
    setDeleteTarget({ _id: companyId, companyName });
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/admin/companies/${deleteTarget._id}`);
      setCompanies(prev => prev.filter(c => c._id !== deleteTarget._id));
      showToast(`${deleteTarget.companyName} deleted successfully.`, 'delete');
    } catch (err) {
      console.error('Failed to delete company:', err);
    } finally {
      setDeleteTarget(null);
    }
  };

  const filtered = companies.filter((c) =>
    (c.primaryUserName && c.primaryUserName.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (c.companyName && c.companyName.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (c.accountNumber && c.accountNumber.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const totalPages = Math.ceil(filtered.length / COMP_PER_PAGE);
  const paginated = filtered.slice((compPage - 1) * COMP_PER_PAGE, compPage * COMP_PER_PAGE);

  return (
    <div className="page-container">
      {/* Header and Controls */}
      <div className="page-header-row acp-header-row">
        <div>
          <div className="acp-title-row">
            <h1 className="acp-title">
              Customer Accounts
            </h1>
            <span className="acp-count-badge">
              {companies.length} Accounts
            </span>
          </div>
          <p className="acp-subtitle">
            Manage customer accounts and internal information.
          </p>
        </div>

        {/* Compact Right Controls: Search + Add */}
        <div className="acp-controls">
          <div className="search-input-box acp-search-box">
            <Search size={13} className="search-icon-inside" />
            <input
              type="text"
              className="form-input acp-search-input"
              placeholder="Search by name or ID..."
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCompPage(1); }}
            />
          </div>

          <button className="btn btn-primary btn-sm" onClick={() => setShowCreateModal(true)}>
            <PlusCircle size={14} />
            <span>Add Account</span>
          </button>
        </div>
      </div>

      {/* Customer Accounts Table */}
      <div className="vopro-card">
        <div className="table-responsive">
          <table className="vopro-table-compact">
            <thead>
              <tr>
                <th className="acp-col-index">#</th>
                <th className="acp-col-customer">Customer</th>
                <th>Email</th>
                <th>Contact Number</th>
                <th className="acp-col-status">Status</th>
                <th className="acp-col-actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="acp-table-state-cell">
                    <div className="acp-loading-inner">
                      <Loader2 size={16} className="spin-icon" />
                      <span>Loading customer accounts...</span>
                    </div>
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="acp-table-state-cell">
                    No customer accounts found matching "{searchTerm}".
                  </td>
                </tr>
              ) : (
                paginated.map((comp) => {
                  const isActive = comp.accountStatus === 'Active';
                  return (
                    <tr key={comp._id} className="acp-table-row" onClick={() => navigate(`/admin/companies/${comp._id}`)}>
                      <td className="acp-cell-index">
                        {(compPage - 1) * COMP_PER_PAGE + paginated.indexOf(comp) + 1}
                      </td>{/* Customer ID + Name combined */}
                      <td>
                        <div className="acp-customer-cell">
                          {/* Name + (ID) on one line */}
                          <div className="acp-customer-name-row">
                            <span className="capitalize-first acp-customer-name">
                              {comp.companyName || comp.primaryUserName || '—'}
                            </span>
                          </div>
                          {/* Icons just below */}
                          <div className="acp-quick-actions" onClick={e => e.stopPropagation()}>
                            <button
                              className="btn btn-secondary btn-sm acp-quick-btn"
                              title="Activity"
                              onClick={() => setActivityCompany(comp)}
                            >
                              <History size={11} className="acp-icon-purple" />
                            </button>
                            <button
                              className="btn btn-secondary btn-sm acp-quick-btn"
                              title="Upload Document"
                              onClick={() => setUploadDocCompany(comp)}
                            >
                              <UploadCloud size={11} className="acp-icon-cyan" />
                            </button>
                            <button
                              className="btn btn-secondary btn-sm acp-quick-btn"
                              title="Notes"
                              onClick={() => setNoteCompany(comp)}
                            >
                              <StickyNote size={11} className="acp-icon-orange" />
                            </button>
                            <button
                              className="btn btn-secondary btn-sm acp-quick-btn"
                              title="Documents"
                              onClick={() => setDocsCompany(comp)}
                            >
                              <FileText size={11} className="acp-icon-cyan" />
                            </button>
                          </div>
                        </div>
                      </td>

                      {/* Email */}
                      <td>
                        <span className="acp-cell-text">
                          {(() => {
                            const e = comp.mainContactEmail || comp.primaryUserEmail || comp.billingContact?.email || '—';
                            return e === '—' ? e : e.charAt(0).toUpperCase() + e.slice(1);
                          })()}
                        </span>
                      </td>

                      {/* Contact Number */}
                      <td>
                        <span className="acp-cell-text">
                          {comp.phone || comp.primaryUserPhone || comp.billingContact?.phone || '—'}
                        </span>
                      </td>

                      {/* Status */}
                      <td>
                        <span className={`status-pill ${isActive ? 'status-active' : 'status-inactive'}`}>
                          <span className="status-dot" />
                          <span>{comp.accountStatus}</span>
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="acp-actions-cell" onClick={e => e.stopPropagation()}>
                        <div className="acp-actions-group">
                          <button
                            className="btn btn-secondary btn-sm acp-action-btn"
                            title="View Account"
                            onClick={() => navigate(`/admin/companies/${comp._id}`)}
                          >
                            <Eye size={13} className="acp-icon-purple" />
                          </button>
                          <button
                            className="btn btn-secondary btn-sm acp-action-btn"
                            title="Edit Account"
                            onClick={() => setEditingCompanyId(comp._id)}
                          >
                            <Edit3 size={13} className="acp-icon-purple" />
                          </button>
                          <button
                            className="btn btn-secondary btn-sm acp-action-btn"
                            title="Add Account Details"
                            onClick={() => setDetailsCompany(comp)}
                          >
                            <PlusCircle size={13} className="acp-icon-violet" />
                          </button>
                          <button
                            className="btn btn-secondary btn-sm acp-action-btn"
                            title="Delete Customer"
                            onClick={() => handleDeleteCompany(comp._id, comp.primaryUserName || comp.companyName)}
                          >
                            <Trash2 size={13} className="acp-icon-danger" />
                          </button>
                          <div className="status-switch-group" onClick={e => e.stopPropagation()}>
                            <button
                              type="button"
                              className={`status-switch-btn ${isActive ? 'btn-is-active' : ''}`}
                              onClick={() => !isActive && handleSetStatus(comp._id, 'Active')}
                            >
                              Active
                            </button>
                            <button
                              type="button"
                              className={`status-switch-btn ${!isActive ? 'btn-is-inactive' : ''}`}
                              onClick={() => isActive && handleSetStatus(comp._id, 'Inactive')}
                            >
                              Inactive
                            </button>
                          </div>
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
          currentPage={compPage}
          totalPages={totalPages}
          totalItems={filtered.length}
          itemsPerPage={COMP_PER_PAGE}
          onPageChange={(p) => setCompPage(p)}
        />
      </div>
      {editingCompanyId && (
        <EditCustomerModal
          companyId={editingCompanyId}
          company={companies.find(c => c._id === editingCompanyId)}
          onClose={() => setEditingCompanyId(null)}
          onSuccess={(updated) => {
            if (updated) {
              setCompanies(prev => prev.map(c =>
                c._id === updated._id ? { ...c, ...updated } : c
              ));
            }
            setEditingCompanyId(null);
            showToast('Customer details updated successfully.');
          }}
          onRefresh={fetchCompanies}
        />
      )}

      {/* Delete Confirm Modal */}
      {deleteTarget && (
        <DeleteConfirmModal
          customerName={deleteTarget.companyName}
          onConfirm={confirmDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}

      {/* Upload Document Modal */}
      {uploadDocCompany && (
        <AdminDocumentUploadModal
          companies={companies}
          defaultCompanyId={uploadDocCompany._id}
          onClose={() => setUploadDocCompany(null)}
          onSuccess={() => { setUploadDocCompany(null); showToast('Document uploaded successfully.'); }}
        />
      )}

      {/* Documents Modal */}
      {docsCompany && (
        <CompanyDocumentsModal
          company={docsCompany}
          companies={companies}
          onClose={() => setDocsCompany(null)}
        />
      )}

      {/* Activity Modal */}
      {activityCompany && (
        <CompanyActivityModal
          company={activityCompany}
          onClose={() => setActivityCompany(null)}
        />
      )}

      {/* Note Modal */}
      {noteCompany && (
        <InternalNoteModal
          companyId={noteCompany._id}
          companies={companies}
          onClose={() => setNoteCompany(null)}
          onSuccess={(_, msg) => { setNoteCompany(null); showToast(msg || 'Note saved successfully.'); }}
        />
      )}

      {/* Account Details Modal */}
      {detailsCompany && (
        <AdminAccountDetailsModal
          companyId={detailsCompany._id}
          company={detailsCompany}
          onClose={() => setDetailsCompany(null)}
          onSuccess={(updated) => {
            if (updated) setCompanies(prev => prev.map(c => c._id === updated._id ? { ...c, ...updated } : c));
            setDetailsCompany(null);
            showToast('Account details saved successfully.');
          }}
        />
      )}

      {/* Add Customer (Company-Based) Modal */}
      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal-content acp-create-modal" onClick={(e) => e.stopPropagation()}>
            <div className="acp-create-modal-header">
              <div>
                <div className="acp-create-modal-title">Add Customer Company</div>
                <div className="acp-create-modal-subtitle">Create a company-based customer account</div>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                className="acp-modal-close-btn"
              >
                <X size={15} />
              </button>
            </div>

            {createError && (
              <div className="scan-progress-banner acp-create-error-banner">
                <AlertCircle size={14} />
                <span>{createError}</span>
              </div>
            )}

            <form onSubmit={handleCreateCompany}>
              <div className="modal-body acp-create-modal-body">
                <div className="modal-grid-2col">
                  <div className="form-group">
                    <label className="form-label">Company Name *</label>
                    <input
                      type="text"
                      className={`form-input ${formErrors.companyName ? 'acp-input-error' : ''}`}
                      placeholder="e.g. Acme Telecom Ltd"
                      value={companyName}
                      onChange={(e) => { setCompanyName(e.target.value); setFormErrors(p => ({ ...p, companyName: '' })); }}
                    />
                    {formErrors.companyName && <span className="acp-field-error">{formErrors.companyName}</span>}
                  </div>

                  <div className="form-group">
                    <label className="form-label">GSTIN</label>
                    <input
                      type="text" className="form-input"
                      placeholder="e.g. 22AAAAA0000A1Z5"
                      value={companyGstin}
                      onChange={(e) => setCompanyGstin(e.target.value)}
                    />
                  </div>
                </div>

                <div className="modal-grid-2col">
                  <div className="form-group">
                    <label className="form-label">Main Email *</label>
                    <input
                      type="email"
                      className={`form-input ${formErrors.companyEmail ? 'acp-input-error' : ''}`}
                      placeholder="e.g. info@acmetelecom.co.uk"
                      value={companyEmail}
                      onChange={(e) => { setCompanyEmail(e.target.value); setFormErrors(p => ({ ...p, companyEmail: '' })); }}
                    />
                    {formErrors.companyEmail && <span className="acp-field-error">{formErrors.companyEmail}</span>}
                  </div>

                  <div className="form-group">
                    <label className="form-label">Telephone *</label>
                    <input
                      type="text"
                      className={`form-input ${formErrors.companyPhone ? 'acp-input-error' : ''}`}
                      placeholder="e.g. +44 121 496 0888"
                      value={companyPhone}
                      onChange={(e) => { setCompanyPhone(e.target.value); setFormErrors(p => ({ ...p, companyPhone: '' })); }}
                    />
                    {formErrors.companyPhone && <span className="acp-field-error">{formErrors.companyPhone}</span>}
                  </div>
                </div>

                <div className="modal-grid-2col">
                  <div className="form-group">
                    <label className="form-label">Website</label>
                    <input
                      type="text"
                      className={`form-input ${formErrors.companyWebsite ? 'acp-input-error' : ''}`}
                      placeholder="e.g. https://acmetelecom.co.uk"
                      value={companyWebsite}
                      onChange={(e) => { setCompanyWebsite(e.target.value); setFormErrors(p => ({ ...p, companyWebsite: '' })); }}
                    />
                    {formErrors.companyWebsite && <span className="acp-field-error">{formErrors.companyWebsite}</span>}
                  </div>

                  <div className="form-group">
                    <label className="form-label">Status</label>
                    <select className="form-select" value={contactStatus} onChange={(e) => setContactStatus(e.target.value)}>
                      <option value="Active">Active</option>
                      <option value="Pending Verification">Pending Verification</option>
                      <option value="Suspended">Suspended</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Company Address (Street)</label>
                  <input
                    type="text" className="form-input"
                    placeholder="e.g. 12 Corporate Way"
                    value={companyStreet}
                    onChange={(e) => setCompanyStreet(e.target.value)}
                  />
                </div>

                <div className="modal-grid-2col">
                  <div className="form-group">
                    <label className="form-label">City</label>
                    <input
                      type="text" className="form-input"
                      placeholder="e.g. London"
                      value={companyCity}
                      onChange={(e) => setCompanyCity(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">State / Province</label>
                    <input
                      type="text" className="form-input"
                      placeholder="e.g. Greater London"
                      value={companyState}
                      onChange={(e) => setCompanyState(e.target.value)}
                    />
                  </div>
                </div>

                <div className="modal-grid-2col">
                  <div className="form-group acp-form-group-flush">
                    <label className="form-label">Postal Code</label>
                    <input
                      type="text" className="form-input"
                      placeholder="e.g. EC1A 1BB"
                      value={companyPostalCode}
                      onChange={(e) => setCompanyPostalCode(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Country</label>
                    <input
                      type="text" className="form-input"
                      placeholder="e.g. United Kingdom"
                      value={companyCountry}
                      onChange={(e) => setCompanyCountry(e.target.value)}
                    />
                  </div>
                </div>

                <div className="acp-billing-section">
                  <div className="acp-billing-title">
                    Billing Summary
                  </div>
                  <div className="modal-grid-2col">
                    <div className="form-group">
                      <label className="form-label">Billing per Month (£)</label>
                      <input
                        type="number" min="0" step="0.01" className="form-input"
                        placeholder="e.g. 1500.00"
                        value={monthlyAmount}
                        onChange={(e) => setMonthlyAmount(e.target.value)}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Credit Period</label>
                      <input
                        type="text" className="form-input"
                        placeholder="e.g. 30 Days / Net 30"
                        value={creditPeriod}
                        onChange={(e) => setCreditPeriod(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="modal-grid-2col">
                    <div className="form-group acp-form-group-flush">
                      <label className="form-label">Billing Cycle (Billing Date)</label>
                      <input
                        type="date"
                        className="form-input"
                        value={billingDate}
                        onChange={(e) => setBillingDate(e.target.value)}
                      />
                    </div>
                    <div className="form-group acp-form-group-flush">
                      <label className="form-label">Due Date</label>
                      <input
                        type="date"
                        className="form-input"
                        value={dueDate}
                        onChange={(e) => setDueDate(e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setShowCreateModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary btn-sm"
                  disabled={createLoading}
                >
                  {createLoading ? (
                    <>
                      <Loader2 size={14} className="spin-icon" />
                      <span>Creating...</span>
                    </>
                  ) : (
                    <span>Create Account</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCompaniesPage;

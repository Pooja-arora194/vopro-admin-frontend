import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import Pagination from '../components/Pagination';
import {
  Receipt,
  Plus,
  Trash2,
  Edit3,
  Eye,
  Loader2,
  Search
} from 'lucide-react';
import api from '../services/api';
import AdminInvoiceCreateModal from '../components/AdminInvoiceCreateModal';
import AdminInvoiceEditModal from '../components/AdminInvoiceEditModal';
import AdminInvoiceViewModal from '../components/AdminInvoiceViewModal';
import DeleteConfirmModal from '../components/DeleteConfirmModal';
import '../styles/AdminInvoices.css';

const AdminInvoicesPage = () => {
  const navigate = useNavigate();
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [companies, setCompanies] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState(null);
  const [viewingInvoice, setViewingInvoice] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [filters, setFilters] = useState({ status: 'All', search: '', companyId: 'All' });
  const [invPage, setInvPage] = useState(1);
  const INV_PER_PAGE = 10;

  const fetchInvoices = async () => {
    try {
      setLoading(true);
      const params = [];
      if (filters.status !== 'All') params.push(`status=${filters.status}`);
      if (filters.search) params.push(`search=${encodeURIComponent(filters.search)}`);
      if (filters.companyId !== 'All') params.push(`companyId=${filters.companyId}`);
      const url = '/invoices' + (params.length ? '?' + params.join('&') : '');
      const res = await api.get(url);
      if (res.data.success) {
        setInvoices(res.data.invoices || []);
      }
    } catch (err) {
      console.error('Failed to load invoices:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCompanies = async () => {
    try {
      const res = await api.get('/admin/companies');
      if (res.data.success) setCompanies(res.data.companies || []);
    } catch (e) {
      console.error('Failed to load companies:', e);
    }
  };

  useEffect(() => {
    fetchInvoices();
  }, [filters]);

  useEffect(() => {
    fetchCompanies();
  }, []);

  const showFeedback = (msg) => {
    toast.success(msg);
  };

  const handleDelete = (id, number) => {
    setDeleteTarget({ id, number });
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/invoices/${deleteTarget.id}`);
      toast.success(`Invoice ${deleteTarget.number} deleted successfully.`);
      setDeleteTarget(null);
      fetchInvoices();
    } catch (e) {
      toast.error('Failed to delete invoice.');
      setDeleteTarget(null);
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await api.patch(`/invoices/${id}/status`, { status: newStatus });
      setInvoices(prev =>
        prev.map(inv => inv._id === id ? { ...inv, status: newStatus } : inv)
      );
      toast.success(`Status updated to ${newStatus}.`);
    } catch (e) {
      toast.error('Failed to update status.');
    }
  };

  // Summary stats
  const totalDue = invoices.reduce((s, i) => i.status === 'Due' ? s + i.amount : s, 0);
  const totalOverdue = invoices.reduce((s, i) => i.status === 'Overdue' ? s + i.amount : s, 0);
  const totalPaid = invoices.reduce((s, i) => i.status === 'Paid' ? s + i.amount : s, 0);
  const totalBilled = invoices.reduce((s, i) => s + i.amount, 0);

  const invTotalPages = Math.ceil(invoices.length / INV_PER_PAGE);
  const paginatedInvoices = invoices.slice((invPage - 1) * INV_PER_PAGE, invPage * INV_PER_PAGE);

  const statusSelectClass = (status) => {
    if (status === 'Paid') return 'status-select-paid';
    if (status === 'Due') return 'status-select-due';
    if (status === 'Overdue') return 'status-select-overdue';
    return 'status-select-cancelled';
  };

  return (
    <div className="page-container">

      {/* Page Header */}
      <div className="admin-invoices-header-bar">
        <div>
          <div className="admininv-title-row">
            <h1 className="admininv-page-title">
              Invoices &amp; Billing
            </h1>
            <span className="admininv-count-pill">
              {invoices.length} Total
            </span>
          </div>
          <p className="admininv-page-subtitle">
            Create, view, edit and manage customer invoices.
          </p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="admin-invoices-stat-grid">
        <div className="admin-invoice-stat-card">
          <div className="invoice-stat-icon-wrapper invoice-stat-icon-purple">
            <Receipt size={20} />
          </div>
          <div>
            <div className="admininv-stat-val admininv-stat-val-dark">
              £{totalBilled.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <div className="admininv-stat-label">Total Billed</div>
          </div>
        </div>
        <div className="admin-invoice-stat-card">
          <div className="invoice-stat-icon-wrapper invoice-stat-icon-mint">
            <Receipt size={20} />
          </div>
          <div>
            <div className="admininv-stat-val admininv-stat-val-mint">
              £{totalPaid.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <div className="admininv-stat-label">Total Paid</div>
          </div>
        </div>
        <div className="admin-invoice-stat-card">
          <div className="invoice-stat-icon-wrapper invoice-stat-icon-amber">
            <Receipt size={20} />
          </div>
          <div>
            <div className="admininv-stat-val admininv-stat-val-amber">
              £{totalDue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <div className="admininv-stat-label">Outstanding Due</div>
          </div>
        </div>
        <div className="admin-invoice-stat-card">
          <div className="invoice-stat-icon-wrapper invoice-stat-icon-red">
            <Receipt size={20} />
          </div>
          <div>
            <div className="admininv-stat-val admininv-stat-val-red">
              £{totalOverdue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <div className="admininv-stat-label">Overdue</div>
          </div>
        </div>
      </div>

      {/* Filter Row */}
      <div className="admin-invoices-filter-row">
        <div className="admin-invoices-filters-left">
          <div className="admininv-search-wrap">
            <Search size={14} className="admininv-search-icon" />
            <input
              type="text"
              className="form-input admininv-search-input"
              placeholder="Search invoice number..."
              value={filters.search}
              onChange={e => setFilters(f => ({ ...f, search: e.target.value }))}
            />
          </div>
          <select
            className="form-select admininv-filter-select admininv-filter-company"
            value={filters.companyId}
            onChange={e => setFilters(f => ({ ...f, companyId: e.target.value }))}
          >
            <option value="All">All Companies</option>
            {companies.map(c => (
              <option key={c._id} value={c._id}>{c.companyName || c.primaryUserName || c.billingContact?.name} ({c.accountNumber})</option>
            ))}
          </select>
          <select
            className="form-select admininv-filter-select admininv-filter-status"
            value={filters.status}
            onChange={e => setFilters(f => ({ ...f, status: e.target.value }))}
          >
            <option value="All">All Statuses</option>
            <option value="Paid">Paid</option>
            <option value="Due">Due</option>
            <option value="Overdue">Overdue</option>
            <option value="Cancelled">Cancelled</option>
          </select>
          {(filters.status !== 'All' || filters.search || filters.companyId !== 'All') && (
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => setFilters({ status: 'All', search: '', companyId: 'All' })}
            >
              Reset
            </button>
          )}
        </div>
        <button
          className="btn btn-primary btn-sm admininv-new-btn"
          onClick={() => setShowCreate(true)}
        >
          <Plus size={14} />
          <span>New Invoice</span>
        </button>
      </div>

      {/* Main Table */}
      <div className="vopro-card">
        <div className="table-responsive">
          <table className="vopro-table-compact">
            <thead>
              <tr>
                <th className="admininv-col-index">#</th>
                <th className="admininv-col-num">Invoice #</th>
                <th className="admininv-col-company">Company</th>
                <th className="admininv-col-amount">Amount (GBP)</th>
                <th className="admininv-col-date">Invoice Date</th>
                <th className="admininv-col-due">Due Date</th>
                <th className="admininv-col-status">Status</th>
                <th className="admininv-col-actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="admininv-table-empty">
                    <div className="admininv-loading-inner">
                      <Loader2 size={16} className="spin-icon" />
                      <span>Loading invoices...</span>
                    </div>
                  </td>
                </tr>
              ) : invoices.length === 0 ? (
                <tr>
                  <td colSpan={6} className="admininv-table-empty">
                    No invoices found. Click <strong>New Invoice</strong> to create one.
                  </td>
                </tr>
              ) : (
                paginatedInvoices.map((inv, idx) => (
                  <tr key={inv._id}>
                    <td className="admininv-cell-index">
                      {(invPage - 1) * INV_PER_PAGE + idx + 1}
                    </td>
                    {/* Invoice # */}
                    <td>
                      <span className="invoice-number-tag admininv-clickable"
                        onClick={() => setViewingInvoice(inv)} title="View invoice">
                        {inv.invoiceNumber}
                      </span>
                    </td>

                    {/* Company */}
                    <td>
                      <div className="capitalize-first admininv-company-name">
                        {inv.company?.companyName || inv.company?.primaryUserName || inv.company?.billingContact?.name || '—'}
                      </div>
                    </td>

                    {/* Amount */}
                    <td>
                      <span className="invoice-amount-tag">
                        £{Number(inv.amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </td>

                    {/* Invoice Date */}
                    <td className="admininv-date-cell">
                      {new Date(inv.invoiceDate).toLocaleDateString()}
                    </td>

                    {/* Due Date */}
                    <td className={`admininv-due-cell ${inv.status === 'Overdue' ? 'admininv-due-overdue' : ''}`}>
                      {new Date(inv.dueDate).toLocaleDateString()}
                    </td>

                    {/* Status */}
                    <td>
                      <select
                        className={`status-select-inline ${statusSelectClass(inv.status)}`}
                        value={inv.status}
                        onChange={e => handleStatusChange(inv._id, e.target.value)}
                      >
                        <option value="Paid">Paid</option>
                        <option value="Due">Due</option>
                        <option value="Overdue">Overdue</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>

                    {/* Actions — View/Download, Edit, Delete */}
                    <td className="admininv-cell-right">
                      <div className="admininv-actions-group">
                        <button className="btn btn-secondary btn-sm admininv-action-btn"
                          title="View / Download invoice" onClick={() => setViewingInvoice(inv)}>
                          <Eye size={13} className="admininv-action-icon-purple" />
                        </button>
                        <button className="btn btn-secondary btn-sm admininv-action-btn"
                          title="Edit invoice" onClick={() => setEditingInvoice(inv)}>
                          <Edit3 size={13} className="admininv-action-icon-purple" />
                        </button>
                        <button className="btn btn-secondary btn-sm admininv-action-btn admininv-action-btn-danger"
                          title="Delete invoice" onClick={() => handleDelete(inv._id, inv.invoiceNumber)}>
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <Pagination
          currentPage={invPage}
          totalPages={invTotalPages}
          totalItems={invoices.length}
          itemsPerPage={INV_PER_PAGE}
          onPageChange={(p) => setInvPage(p)}
        />
      </div>
      {showCreate && (
        <AdminInvoiceCreateModal
          isOpen={showCreate}
          onClose={() => setShowCreate(false)}
          onSuccess={(newInv, msg) => {
            showFeedback(msg || 'Invoice created successfully!');
            fetchInvoices();
          }}
          companies={companies}
        />
      )}

      {editingInvoice && (
        <AdminInvoiceEditModal
          isOpen={!!editingInvoice}
          invoice={editingInvoice}
          onClose={() => setEditingInvoice(null)}
          onSuccess={(updatedInv, msg) => {
            showFeedback(msg || 'Invoice updated successfully!');
            fetchInvoices();
            setEditingInvoice(null);
          }}
        />
      )}

      {viewingInvoice && (
        <AdminInvoiceViewModal
          isOpen={!!viewingInvoice}
          invoice={viewingInvoice}
          onClose={() => setViewingInvoice(null)}
        />
      )}

      {deleteTarget && (
        <DeleteConfirmModal
          customerName={`Invoice ${deleteTarget.number}`}
          onConfirm={confirmDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
};

export default AdminInvoicesPage;

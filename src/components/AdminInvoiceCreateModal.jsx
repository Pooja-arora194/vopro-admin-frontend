import React, { useState, useEffect } from 'react';
import {
  X,
  Receipt,
  Plus,
  Trash2,
  RefreshCw,
  Loader2,
  AlertCircle,
  Building2,
  User,
  Calendar,
  CreditCard
} from 'lucide-react';
import api from '../services/api';
import '../styles/Modals.css';
import '../styles/AdminInvoices.css';
import '../styles/AdminInvoiceModals.css';

const AdminInvoiceCreateModal = ({
  isOpen,
  onClose,
  onSuccess,
  preselectedCompanyId = null,
  companies = []
}) => {
  const generateNumber = () => {
    const year = new Date().getFullYear();
    const rand = Math.floor(1000 + Math.random() * 9000);
    return `INV-${year}-${rand}`;
  };

  const getTodayDate = () => {
    return new Date().toISOString().split('T')[0];
  };

  const getDefaultDueDate = () => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return d.toISOString().split('T')[0];
  };

  const [companyId, setCompanyId] = useState(preselectedCompanyId || '');
  const [invoiceNumber, setInvoiceNumber] = useState(generateNumber());
  const [invoiceDate, setInvoiceDate] = useState(getTodayDate());
  const [dueDate, setDueDate] = useState(getDefaultDueDate());
  const [status, setStatus] = useState('Due');
  const [paymentMethod, setPaymentMethod] = useState('BACS / Direct Debit');
  const [currency] = useState('GBP');
  const [notes, setNotes] = useState(
    'Payment terms: Net 30 days. Remittance via BACS or Direct Debit. Late payments subject to statutory interest.'
  );

  const [items, setItems] = useState([
    {
      description: '',
      quantity: 1,
      unitPrice: 0.00
    }
  ]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (preselectedCompanyId) {
      setCompanyId(preselectedCompanyId);
    } else if (companies.length > 0 && !companyId) {
      setCompanyId(companies[0]._id);
    }
  }, [preselectedCompanyId, companies]);

  if (!isOpen) return null;

  // Add line item
  const handleAddItem = () => {
    setItems([
      ...items,
      {
        description: '',
        quantity: 1,
        unitPrice: 0.00
      }
    ]);
  };

  // Remove line item
  const handleRemoveItem = (index) => {
    if (items.length <= 1) {
      setError('Invoice must contain at least one line item.');
      return;
    }
    setError('');
    setItems(items.filter((_, i) => i !== index));
  };

  // Update line item field
  const handleItemChange = (index, field, value) => {
    const updated = [...items];
    updated[index] = {
      ...updated[index],
      [field]: field === 'description' ? value : Number(value)
    };
    setItems(updated);
  };

  // Financial calculations
  const calculateSubtotal = () => {
    return items.reduce((sum, item) => {
      const q = Number(item.quantity) || 0;
      const p = Number(item.unitPrice) || 0;
      return sum + (q * p);
    }, 0);
  };

  const subtotal = calculateSubtotal();
  const vat = Math.round(subtotal * 0.20 * 100) / 100;
  const grandTotal = Math.round((subtotal + vat) * 100) / 100;

  const [fieldErrors, setFieldErrors] = useState({});

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const errs = {};
    if (!companyId) errs.companyId = 'Please select a company account';
    if (!invoiceNumber.trim()) errs.invoiceNumber = 'Invoice number is required';
    if (!dueDate) errs.dueDate = 'Due date is required';
    if (subtotal <= 0) errs.amount = 'Total amount must be greater than zero';
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) return;

    try {
      setLoading(true);
      const res = await api.post('/invoices', {
        companyId,
        invoiceNumber: invoiceNumber.trim().toUpperCase(),
        invoiceDate,
        dueDate,
        items,
        notes,
        currency,
        status,
        paymentMethod
      });

      if (res.data.success) {
        onSuccess(res.data.invoice, 'Invoice created successfully!');
        onClose();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate invoice. Please check the inputs.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content aim-modal-820-flex"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="modal-header">
          <div className="aim-header-title-row">
            <div className="modal-header-icon-box aim-icon-purple">
              <Receipt size={18} />
            </div>
            <div>
              <h3 className="aim-header-title-md">
                Create Company Invoice
              </h3>
              <p className="aim-header-subtitle">
                Issue official tax billing statement with line-item breakdown
              </p>
            </div>
          </div>
          <button className="modal-close-btn" onClick={onClose} disabled={loading}>
            <X size={18} />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="aim-form-scroll">
          {error && (
            <div className="aim-error-banner">
              <AlertCircle size={16} className="aim-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Row 1: Customer Account & Invoice Number */}
          <div className="modal-grid-2col" >
            <div className="form-group">
              <label className="form-label aim-label-icon-6">
                <Building2 size={13} color="#6D2CF9" />
                <span>Company *</span>
              </label>
              <select
                className={`form-select ${fieldErrors.companyId ? 'aim-input-error' : ''}`}
                value={companyId}
                onChange={(e) => { setCompanyId(e.target.value); setFieldErrors(p => ({ ...p, companyId: '' })); }}
                disabled={loading || Boolean(preselectedCompanyId)}
              >
                <option value="">-- Select Company --</option>
                {companies.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.companyName || c.primaryUserName || c.billingContact?.name} ({c.accountNumber})
                  </option>
                ))}
              </select>
              {fieldErrors.companyId && <span className="aim-field-error">{fieldErrors.companyId}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">
                <span>Invoice Number *</span>
              </label>
              <div className="aim-input-row">
                <input
                  type="text"
                  className={`form-input aim-input-mono-bold ${fieldErrors.invoiceNumber ? 'aim-input-error' : ''}`}
                  value={invoiceNumber}
                  onChange={(e) => { setInvoiceNumber(e.target.value); setFieldErrors(p => ({ ...p, invoiceNumber: '' })); }}
                  placeholder="INV-2026-XXXX"
                />
                <button
                  type="button"
                  className="btn btn-secondary btn-sm aim-icon-btn-34"
                  title="Generate"
                  onClick={() => setInvoiceNumber(generateNumber())}
                >
                  <RefreshCw size={13} />
                </button>
              </div>
              {fieldErrors.invoiceNumber && <span className="aim-field-error">{fieldErrors.invoiceNumber}</span>}
            </div>
          </div>

          {/* Row 2: Dates & Status */}
          <div className="modal-grid-3col">
            <div className="form-group">
              <label className="form-label aim-label-icon-5">
                <Calendar size={12} color="#6D2CF9" />
                <span>Issue Date</span>
              </label>
              <input
                type="date"
                className="form-input"
                value={invoiceDate}
                onChange={(e) => setInvoiceDate(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label aim-label-icon-5">
                <Calendar size={12} color="#FF6633" />
                <span>Payment Due Date *</span>
              </label>
              <input
                type="date"
                className={`form-input ${fieldErrors.dueDate ? 'aim-input-error' : ''}`}
                value={dueDate}
                onChange={(e) => { setDueDate(e.target.value); setFieldErrors(p => ({ ...p, dueDate: '' })); }}
              />
              {fieldErrors.dueDate && <span className="aim-field-error">{fieldErrors.dueDate}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">Status</label>
              <select
                className="form-select"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="Due">Due (Pending)</option>
                <option value="Paid">Paid (Settled)</option>
                <option value="Overdue">Overdue</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          {/* Line Items */}
          <div className="form-group aim-mb-4">
            <div className="aim-items-header">
              <label className="form-label aim-m-0">Line Items *</label>
              <button
                type="button"
                className="btn btn-secondary btn-sm aim-add-item-btn"
                onClick={handleAddItem}
              >
                <Plus size={13} />
                <span>Add Item</span>
              </button>
            </div>

            <div className="aim-items-list">
              {items.map((item, index) => (
                <div
                  key={index}
                  className="aim-item-card"
                >
                  <div className="aim-item-grid">
                    <div className="form-group aim-mb-0">
                      <label className="form-label aim-item-label">
                        Product / Description
                      </label>
                      <input
                        type="text"
                        className="form-input"
                        value={item.description}
                        onChange={(e) => handleItemChange(index, 'description', e.target.value)}
                        placeholder="e.g. Consulting services"
                      />
                    </div>

                    <div className="form-group aim-mb-0">
                      <label className="form-label aim-item-label">
                        Qty
                      </label>
                      <input
                        type="number"
                        className="form-input aim-text-right"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                      />
                    </div>

                    <div className="form-group aim-mb-0">
                      <label className="form-label aim-item-label">
                        Unit Price (£)
                      </label>
                      <input
                        type="number"
                        className="form-input aim-text-right"
                        min="0"
                        step="0.01"
                        value={item.unitPrice}
                        onChange={(e) => {
                          handleItemChange(index, 'unitPrice', e.target.value);
                          setFieldErrors(p => ({ ...p, amount: '' }));
                        }}
                      />
                    </div>

                    <button
                      type="button"
                      className="btn btn-secondary btn-sm aim-remove-item-btn"
                      title="Remove item"
                      onClick={() => handleRemoveItem(index)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {fieldErrors.amount && (
              <span className="aim-field-error aim-mt-6">
                {fieldErrors.amount}
              </span>
            )}

            {/* Summary Card */}
            <div className="line-items-summary-card aim-mt-16">
              <div className="line-items-summary-row">
                <span>Subtotal</span>
                <span>£{subtotal.toFixed(2)}</span>
              </div>
              <div className="line-items-summary-row">
                <span>GST (20%)</span>
                <span>£{vat.toFixed(2)}</span>
              </div>
              <div className="line-items-summary-row line-items-summary-total">
                <span>Grand Total</span>
                <span>£{grandTotal.toFixed(2)}</span>
              </div>
            </div>
          </div>

        </form>

        {/* Modal Footer */}
        <div className="modal-footer">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-primary aim-btn-icon-md"
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 size={15} className="spin-icon" />
                <span>Generating Invoice...</span>
              </>
            ) : (
              <>
                <Receipt size={15} />
                <span>Create Invoice</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminInvoiceCreateModal;


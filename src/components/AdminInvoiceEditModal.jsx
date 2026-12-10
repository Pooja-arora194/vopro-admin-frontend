import React, { useState, useEffect } from 'react';
import {
  X,
  Edit3,
  Plus,
  Trash2,
  Loader2,
  AlertCircle,
  Building2,
  Calendar,
  CreditCard
} from 'lucide-react';
import api from '../services/api';
import '../styles/Modals.css';
import '../styles/AdminInvoices.css';
import '../styles/AdminInvoiceModals.css';

const AdminInvoiceEditModal = ({
  invoice,
  isOpen,
  onClose,
  onSuccess
}) => {
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [invoiceDate, setInvoiceDate] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [status, setStatus] = useState('Due');
  const [paymentMethod, setPaymentMethod] = useState('BACS / Direct Debit');
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (invoice) {
      setInvoiceNumber(invoice.invoiceNumber || '');
      setInvoiceDate(invoice.invoiceDate ? invoice.invoiceDate.split('T')[0] : '');
      setDueDate(invoice.dueDate ? invoice.dueDate.split('T')[0] : '');
      setStatus(invoice.status || 'Due');
      setPaymentMethod(invoice.paymentMethod || 'BACS / Direct Debit');
      setNotes(invoice.notes || '');

      if (invoice.items && invoice.items.length > 0) {
        setItems(invoice.items.map(it => ({
          description: it.description,
          quantity: it.quantity,
          unitPrice: it.unitPrice
        })));
      } else {
        setItems([{
          description: 'Telecom Services',
          quantity: 1,
          unitPrice: invoice.amount || 0
        }]);
      }
    }
  }, [invoice]);

  if (!isOpen || !invoice) return null;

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

  const handleRemoveItem = (index) => {
    if (items.length <= 1) {
      setError('Invoice must have at least one line item.');
      return;
    }
    setError('');
    setItems(items.filter((_, i) => i !== index));
  };

  const handleItemChange = (index, field, value) => {
    const updated = [...items];
    updated[index] = {
      ...updated[index],
      [field]: field === 'description' ? value : Number(value)
    };
    setItems(updated);
  };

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
    if (!invoiceNumber.trim()) errs.invoiceNumber = 'Invoice number is required';
    if (!dueDate) errs.dueDate = 'Due date is required';
    if (subtotal <= 0) errs.amount = 'Total amount must be greater than zero';
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) return;

    try {
      setLoading(true);
      const res = await api.put(`/invoices/${invoice._id}`, {
        invoiceNumber: invoiceNumber.trim().toUpperCase(),
        invoiceDate,
        dueDate,
        items,
        notes,
        status,
        paymentMethod
      });

      if (res.data.success) {
        onSuccess(res.data.invoice, 'Invoice updated successfully!');
        onClose();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update invoice.');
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
        {/* Header */}
        <div className="modal-header">
          <div className="aim-header-title-row">
            <div className="modal-header-icon-box aim-icon-purple">
              <Edit3 size={18} />
            </div>
            <div>
              <h3 className="aim-header-title-md">
                Edit Invoice {invoice.invoiceNumber}
              </h3>
              <p className="aim-header-subtitle">
                Company: <strong>{invoice.company?.companyName || invoice.company?.primaryUserName || invoice.company?.billingContact?.name || 'Company'}</strong> ({invoice.company?.accountNumber || 'VP-CUST'})
              </p>
            </div>
          </div>
          <button className="modal-close-btn" onClick={onClose} disabled={loading}>
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="aim-form-scroll">
          {error && (
            <div className="aim-error-banner">
              <AlertCircle size={16} className="aim-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Row 1: Invoice Number & Status */}
          <div className="modal-grid-2col" >
            <div className="form-group">
              <label className="form-label">Invoice Number *</label>
              <input
                type="text"
                className={`form-input aim-input-mono-bold ${fieldErrors.invoiceNumber ? 'aim-input-error' : ''}`}
                value={invoiceNumber}
                onChange={(e) => { setInvoiceNumber(e.target.value); setFieldErrors(p => ({ ...p, invoiceNumber: '' })); }}
              />
              {fieldErrors.invoiceNumber && <span className="aim-field-error">{fieldErrors.invoiceNumber}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">Payment Status</label>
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

          {/* Row 2: Dates */}
          <div className="modal-grid-2col" >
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
                <span>Due Date *</span>
              </label>
              <input
                type="date"
                className={`form-input ${fieldErrors.dueDate ? 'aim-input-error' : ''}`}
                value={dueDate}
                onChange={(e) => { setDueDate(e.target.value); setFieldErrors(p => ({ ...p, dueDate: '' })); }}
              />
              {fieldErrors.dueDate && <span className="aim-field-error">{fieldErrors.dueDate}</span>}
            </div>
          </div>

          {/* Line Items */}
          <div className="form-group aim-mb-8">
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

        {/* Footer */}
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
                <span>Updating Invoice...</span>
              </>
            ) : (
              <>
                <Edit3 size={15} />
                <span>Save Changes</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminInvoiceEditModal;


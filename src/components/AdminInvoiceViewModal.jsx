import React from 'react';
import { X, Printer, Download, Receipt, Building2, Calendar } from 'lucide-react';
import StatusBadge from './StatusBadge';
import '../styles/Modals.css';
import '../styles/AdminInvoices.css';
import '../styles/AdminInvoiceModals.css';

const AdminInvoiceViewModal = ({
  invoice,
  isOpen,
  onClose
}) => {
  if (!isOpen || !invoice) return null;

  const handlePrint = () => {
    window.print();
  };

  const company = invoice.company || {};
  const items = invoice.items || [];
  const subtotal = invoice.subtotal || (invoice.amount ? invoice.amount / 1.2 : 0);
  const tax = invoice.tax || (invoice.amount ? invoice.amount - subtotal : 0);
  const total = invoice.amount || 0;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content aim-modal-800-flex"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Top Bar */}
        <div className="modal-header no-print">
          <div className="aim-header-title-row">
            <div className="modal-header-icon-box aim-icon-purple">
              <Receipt size={18} />
            </div>
            <div>
              <h3 className="aim-header-title-md">
                Tax Invoice Statement: {invoice.invoiceNumber}
              </h3>
              <p className="aim-header-subtitle">
                Official customer billing document
              </p>
            </div>
          </div>
          <div className="aim-header-actions">
            <button
              className="btn btn-secondary btn-sm aim-btn-icon-sm"
              onClick={handlePrint}
            >
              <Printer size={14} />
              <span>Print / PDF</span>
            </button>
            <button className="modal-close-btn" onClick={onClose}>
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Printable Invoice Target */}
        <div
          id="printable-invoice-target"
          className="printable-invoice-container aim-scroll-body"
        >
          {/* Brand Header — Customer info left, Invoice info right */}
          <div className="invoice-brand-row">
            <div>
              <div className="aim-view-company-name">
                {(() => {
                  const n = company.companyName || company.primaryUserName || '—';
                  return n === '—' ? n : n.charAt(0).toUpperCase() + n.slice(1);
                })()}
              </div>
              <div className="aim-view-account-ref">
                Account Ref: <strong className="aim-text-purple">{company.accountNumber || ''}</strong>
              </div>
              <div className="aim-view-company-details">
                {company.billingContact?.name && <div>Attn: {company.billingContact.name}</div>}
                {(company.billingContact?.email || company.email) && <div>{company.billingContact?.email || company.email}</div>}
                {company.address?.street && <div>{company.address.street}</div>}
                {(company.address?.city || company.address?.postalCode) && (
                  <div>{[company.address?.city, company.address?.postalCode].filter(Boolean).join(', ')}</div>
                )}
                {company.address?.country && <div>{company.address.country}</div>}
              </div>
            </div>

            <div className="aim-text-right">
              <div className="aim-view-tax-title">
                TAX INVOICE
              </div>
              <div className="aim-view-inv-num">
                {invoice.invoiceNumber}
              </div>
              <div className="aim-view-inv-dates">
                Issued: <strong>{new Date(invoice.invoiceDate).toLocaleDateString()}</strong><br />
                Due Date: <strong className={invoice.status === 'Overdue' ? 'aim-view-due-overdue' : 'aim-view-due-normal'}>
                  {new Date(invoice.dueDate).toLocaleDateString()}
                </strong>
              </div>
            </div>
          </div>

          {/* Itemized Table */}
          <table className="invoice-preview-items">
            <thead>
              <tr>
                <th className="aim-col-45">Description of Telecom Services</th>
                <th className="aim-col-15-center">Quantity</th>
                <th className="aim-col-20-right">Unit Price</th>
                <th className="aim-col-20-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {items.length > 0 ? (
                items.map((it, idx) => (
                  <tr key={idx}>
                    <td>
                      <div className="aim-text-ink">{it.description}</div>
                    </td>
                    <td className="aim-view-td-qty">{it.quantity}</td>
                    <td className="aim-view-td-money">
                      ₹{Number(it.unitPrice || 0).toFixed(2)}
                    </td>
                    <td className="aim-view-td-money">
                      ₹{Number(it.total || (it.quantity * it.unitPrice) || 0).toFixed(2)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td className="aim-text-ink">Enterprise Telecommunications Billing Period</td>
                  <td className="aim-text-center">1</td>
                  <td className="aim-view-td-money-plain">₹{total.toFixed(2)}</td>
                  <td className="aim-view-td-money-plain">₹{total.toFixed(2)}</td>
                </tr>
              )}
            </tbody>
          </table>

          {/* Totals Box */}
          <div className="invoice-preview-totals">
            <div className="invoice-preview-totals-box">
              <div className="aim-view-total-row">
                <span>Subtotal (Net):</span>
                <span className="aim-mono">₹{Number(subtotal).toFixed(2)}</span>
              </div>
              <div className="aim-view-total-row">
                <span>VAT @ 20.0%:</span>
                <span className="aim-mono">₹{Number(tax).toFixed(2)}</span>
              </div>
              <div className="aim-view-total-due-row">
                <span>Total Amount Due:</span>
                <span className="aim-view-total-due-val">
                  ₹{Number(total).toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="modal-footer no-print">
          <button className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
          <button
            className="btn btn-primary aim-btn-icon-md"
            onClick={handlePrint}
          >
            <Printer size={15} />
            <span>Print Tax Invoice</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminInvoiceViewModal;


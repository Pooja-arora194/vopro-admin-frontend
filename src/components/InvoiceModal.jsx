import React from 'react';
import { X, Printer } from 'lucide-react';
import StatusBadge from './StatusBadge';
import '../styles/Modals.css';
import '../styles/AdminInvoiceModals.css';

const InvoiceModal = ({ invoice, onClose }) => {
  if (!invoice) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content aim-modal-750" onClick={(e) => e.stopPropagation()}>
        {/* Modal Header */}
        <div className="modal-header">
          <div className="aim-header-title-row">
            <h3 className="aim-header-title-lg">
              Tax Invoice {invoice.invoiceNumber}
            </h3>
            <StatusBadge status={invoice.status} />
          </div>
          <button onClick={onClose} className="modal-close-btn">
            <X size={20} />
          </button>
        </div>

        {/* Modal Body: Printable Invoice View */}
        <div className="modal-body" id="printable-invoice">
          {/* Header Banner */}
          <div className="invoice-brand-row">
            <div>
              <div className="aim-brand-title-row">
                <span className="aim-brand-vopro">
                  VoPro
                </span>
                <span className="aim-brand-sub">
                  Telecommunications Ltd
                </span>
              </div>
              <div className="aim-brand-addr">
                VoPro Tower, 100 Bishopsgate<br />
                London EC2N 4AG, United Kingdom<br />
                VAT Reg: GB 948 2018 33 | Co. Reg: 08392019
              </div>
            </div>

            <div className="aim-text-right">
              <div className="aim-invoice-label">
                INVOICE
              </div>
              <div className="aim-invoice-num-mono">
                {invoice.invoiceNumber}
              </div>
              <div className="aim-invoice-dates">
                Issued: {new Date(invoice.invoiceDate).toLocaleDateString()}<br />
                Due: <strong className={invoice.status === 'Overdue' ? 'aim-due-overdue' : 'aim-due-normal'}>
                  {new Date(invoice.dueDate).toLocaleDateString()}
                </strong>
              </div>
            </div>
          </div>

          {/* Billed To / Account Information */}
          <div className="modal-highlight-box modal-grid-2col aim-gap-20">
            <div>
              <div className="aim-meta-kicker">
                Billed To Customer:
              </div>
              <div className="aim-billed-company">
                {invoice.company?.companyName || 'Apex Logistics UK Ltd'}
              </div>
              <div className="aim-billed-ref">
                Account Ref: <strong>{invoice.company?.accountNumber || 'VP-CUST'}</strong>
              </div>
              <div className="aim-billed-addr">
                {invoice.company?.billingContact?.address || 'United Kingdom'}
              </div>
            </div>

            <div className="aim-text-right">
              <div className="aim-meta-kicker">
                Payment Status:
              </div>
              <div className="aim-mb-6">
                <StatusBadge status={invoice.status} />
              </div>
              <div className="aim-terms-text">
                Terms: <strong>Net 30 Days</strong>
              </div>
              {invoice.paidAt && (
                <div className="aim-settled-text">
                  Settled on {new Date(invoice.paidAt).toLocaleDateString()}
                </div>
              )}
            </div>
          </div>

          {/* Itemized Breakdown Table */}
          <table className="vopro-table aim-mb-24">
            <thead>
              <tr>
                <th className="aim-col-55">Description / Service Provision</th>
                <th className="aim-text-center">Qty</th>
                <th className="aim-text-right">Unit Price</th>
                <th className="aim-text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {invoice.items && invoice.items.length > 0 ? (
                invoice.items.map((item, idx) => (
                  <tr key={idx}>
                    <td>
                      <div className="aim-item-desc">
                        {item.description}
                      </div>
                    </td>
                    <td className="aim-item-qty">
                      {item.quantity}
                    </td>
                    <td className="aim-item-price">
                      £{Number(item.unitPrice).toFixed(2)}
                    </td>
                    <td className="aim-item-total">
                      £{Number(item.total).toFixed(2)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td>VoPro Unified Telephony Recurring Cloud PBX & Trunking Retainer</td>
                  <td className="aim-text-center">1</td>
                  <td className="aim-text-right">£{Number(invoice.amount * 0.833).toFixed(2)}</td>
                  <td className="aim-text-right">£{Number(invoice.amount * 0.833).toFixed(2)}</td>
                </tr>
              )}
            </tbody>
          </table>

          {/* Financial Totals */}
          <div className="invoice-totals-wrapper">
            <div className="invoice-totals-box">
              <div className="invoice-total-line">
                <span>Subtotal:</span>
                <span className="aim-font-mono">
                  £{Number(invoice.subtotal || invoice.amount * 0.833).toFixed(2)}
                </span>
              </div>
              <div className="invoice-total-line">
                <span>UK VAT (20.0%):</span>
                <span className="aim-font-mono">
                  £{Number(invoice.tax || invoice.amount * 0.167).toFixed(2)}
                </span>
              </div>
              <div className="invoice-grand-total">
                <span>Total Amount:</span>
                <span className="aim-grand-total-val">
                  £{Number(invoice.amount).toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          {/* Bank Payment Information Box */}
          <div className="bank-details-box">
            <div className="aim-bank-title">
              BACS / Electronic Bank Transfer Instructions:
            </div>
            <div>Bank: Barclays Corporate Banking UK | Sort Code: 20-00-00 | Account No: 83920192</div>
            <div>Beneficiary: VoPro Telecommunications Ltd | Reference: <strong>{invoice.invoiceNumber}</strong></div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={handlePrint}>
            <Printer size={16} />
            <span>Print Invoice</span>
          </button>
          <button className="btn btn-primary" onClick={onClose}>
            <span>Done</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default InvoiceModal;

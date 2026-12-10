import React, { useState } from 'react';
import { X, Save, Building, AlertCircle, Loader2 } from 'lucide-react';
import api from '../services/api';
import '../styles/Modals.css';
import '../styles/AccountEditModal.css';

const AccountEditModal = ({ company, onClose, onSuccess }) => {
  const [phone, setPhone] = useState(company?.phone || '');
  const [website, setWebsite] = useState(company?.website || '');
  const [street, setStreet] = useState(company?.address?.street || '');
  const [city, setCity] = useState(company?.address?.city || '');
  const [state, setState] = useState(company?.address?.state || '');
  const [postalCode, setPostalCode] = useState(company?.address?.postalCode || '');
  const [country, setCountry] = useState(company?.address?.country || 'United Kingdom');

  const [billingName, setBillingName] = useState(company?.billingContact?.name || '');
  const [billingEmail, setBillingEmail] = useState(company?.billingContact?.email || '');
  const [billingPhone, setBillingPhone] = useState(company?.billingContact?.phone || '');
  const [billingAddress, setBillingAddress] = useState(company?.billingContact?.address || '');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (phone.trim() && !/^[\d\s+\-]{7,}$/.test(phone.trim())) {
      setError('Main switchboard telephone must be at least 7 characters and contain only digits, spaces, + or -.');
      return;
    }

    if (website.trim() && !/^https?:\/\/.+/.test(website.trim())) {
      setError('Corporate website must start with http:// or https://.');
      return;
    }

    if (billingEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(billingEmail.trim())) {
      setError('Please enter a valid billing email address.');
      return;
    }

    setLoading(true);

    try {
      const res = await api.put(`/companies/${company._id}/permitted-info`, {
        phone,
        website,
        street,
        city,
        state,
        postalCode,
        country,
        billingName,
        billingEmail,
        billingPhone,
        billingAddress
      });

      if (res.data.success) {
        onSuccess(res.data.company);
        onClose();
      }
    } catch (err) {
      setLoading(false);
      setError(err.response?.data?.message || 'Failed to update permitted information.');
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content acem-modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="acem-header-left">
            <div className="modal-header-icon-box modal-header-icon-primary">
              <Building size={20} />
            </div>
            <div>
              <h3 className="acem-header-title">
                Update Permitted Account Details
              </h3>
              <p className="acem-header-subtitle">
                All amendments will be time-stamped and logged in your account audit trail.
              </p>
            </div>
          </div>
          <button onClick={onClose} className="modal-close-btn">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && (
              <div className="scan-progress-banner acem-error-banner">
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
            )}

            {/* Readonly Company Legal Name */}
            <div className="form-group">
              <label className="form-label">Company Legal Name (Registered)</label>
              <input
                type="text"
                className="form-input acem-input-disabled"
                disabled
                value={company?.companyName || ''}
              />
              <span className="acem-field-hint">
                Legal entity name modifications require VoPro contract amendment.
              </span>
            </div>

            {/* General Contact Info */}
            <div className="modal-grid-2col">
              <div className="form-group">
                <label className="form-label">Main Switchboard Telephone</label>
                <input
                  type="text"
                  className="form-input"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Corporate Website</label>
                <input
                  type="text"
                  className="form-input"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>
            </div>

            {/* Address */}
            <div className="form-group">
              <label className="form-label">Registered Office Street Address</label>
              <input
                type="text"
                className="form-input"
                value={street}
                onChange={(e) => setStreet(e.target.value)}
              />
            </div>

            <div className="modal-grid-3col">
              <div className="form-group">
                <label className="form-label">City</label>
                <input
                  type="text"
                  className="form-input"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Postcode</label>
                <input
                  type="text"
                  className="form-input"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Country</label>
                <input
                  type="text"
                  className="form-input"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                />
              </div>
            </div>

            {/* Billing Contact Section */}
            <div className="modal-highlight-box acem-billing-box">
              <div className="acem-billing-title">
                Billing & Accounts Payable Contact Details:
              </div>

              <div className="modal-grid-2col acem-grid-mb">
                <div>
                  <label className="form-label acem-sub-label">Billing Contact Name</label>
                  <input
                    type="text"
                    className="form-input"
                    value={billingName}
                    onChange={(e) => setBillingName(e.target.value)}
                  />
                </div>

                <div>
                  <label className="form-label acem-sub-label">Billing Email</label>
                  <input
                    type="email"
                    className="form-input"
                    value={billingEmail}
                    onChange={(e) => setBillingEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="modal-grid-2col">
                <div>
                  <label className="form-label acem-sub-label">Billing Telephone</label>
                  <input
                    type="text"
                    className="form-input"
                    value={billingPhone}
                    onChange={(e) => setBillingPhone(e.target.value)}
                  />
                </div>

                <div>
                  <label className="form-label acem-sub-label">Billing Address</label>
                  <input
                    type="text"
                    className="form-input"
                    value={billingAddress}
                    onChange={(e) => setBillingAddress(e.target.value)}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={loading}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 size={16} className="spin-icon" />
                  <span>Saving Changes...</span>
                </>
              ) : (
                <>
                  <Save size={16} />
                  <span>Save & Record Audit</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AccountEditModal;

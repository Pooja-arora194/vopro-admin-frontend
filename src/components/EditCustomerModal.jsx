import React, { useState, useEffect } from 'react';
import { X, Save, Loader2, AlertCircle, CheckCircle2, UserCog, Eye, EyeOff } from 'lucide-react';
import api from '../services/api';
import PhoneInputWithCode from './PhoneInputWithCode';
import '../styles/Modals.css';
import '../styles/EditCustomerModal.css';

const EditCustomerModal = ({ companyId, company: initialCompany, onClose, onSuccess, onRefresh }) => {
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(!initialCompany);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [form, setForm] = useState({
    companyName: '',
    gstin: '',
    mainContactEmail: '',
    phone: '',
    website: '',
    accountStatus: 'Active',
    street: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'United Kingdom',
    monthlyAmount: '',
    billingDate: '',
    dueDate: '',
    creditPeriod: '',
  });

  useEffect(() => {
    const tid = companyId || initialCompany?._id;
    if (!tid) return;
    setFetching(true);
    api.get(`/admin/companies/${tid}`)
      .then(r => {
        if (r.data.success) {
          const c = r.data.company;
          const primaryContact = r.data.contacts?.find(u => u.isPrimaryContact);
          setForm({
            companyName: c.companyName || primaryContact?.name || '',
            gstin: c.gstin || c.vatNumber || '',
            mainContactEmail: c.mainContactEmail || primaryContact?.email || c.billingContact?.email || '',
            phone: c.phone || primaryContact?.phone || '',
            website: c.website || '',
            accountStatus: c.accountStatus || 'Active',
            street: c.address?.street || '',
            city: c.address?.city || '',
            state: c.address?.state || '',
            postalCode: c.address?.postalCode || '',
            country: c.address?.country || 'United Kingdom',
            monthlyAmount: c.billingSummary?.monthlyAmount ?? '',
            billingDate: c.billingSummary?.billingDate || '',
            dueDate: c.billingSummary?.dueDate || '',
            creditPeriod: c.billingSummary?.creditPeriod || '',
          });
        }
      })
      .catch(err => setError(err.response?.data?.message || 'Failed to load.'))
      .finally(() => setFetching(false));
  }, [companyId]);

  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.companyName.trim() || form.companyName.trim().length < 2) e.companyName = 'Company name must be at least 2 characters';
    if (!form.mainContactEmail.trim()) e.mainContactEmail = 'Main email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.mainContactEmail.trim())) e.mainContactEmail = 'Email is invalid';
    if (!form.phone.trim()) e.phone = 'Telephone is required';
    else if (!/^[\d\s+\-()]{7,}$/.test(form.phone.trim())) e.phone = 'Enter a valid telephone number (min 7 digits)';
    if (form.website.trim() && !/^https?:\/\/[^\s$.?#].[^\s]*$/i.test(form.website.trim())) {
      e.website = 'Enter a valid URL (include http:// or https://)';
    }
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setLoading(true);
    const tid = companyId || initialCompany?._id;
    try {
      const res = await api.put(`/admin/companies/${tid}`, {
        companyName: form.companyName.trim(),
        gstin: form.gstin.trim(),
        vatNumber: form.gstin.trim(),
        mainContactEmail: form.mainContactEmail.trim(),
        phone: form.phone.trim(),
        website: form.website.trim(),
        accountStatus: form.accountStatus,
        street: form.street.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        postalCode: form.postalCode.trim(),
        country: form.country.trim(),
        monthlyAmount: Number(form.monthlyAmount) || 0,
        billingDate: form.billingDate.trim(),
        dueDate: form.dueDate.trim(),
        creditPeriod: form.creditPeriod.trim(),
      });
      if (res.data.success) {
        setSuccess(true);
        if (onSuccess) onSuccess(res.data.company);
        if (onRefresh) onRefresh();
        setTimeout(() => onClose(), 800);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update company.');
    } finally {
      setLoading(false);
    }
  };

  const set = (field, val) => setForm(p => ({ ...p, [field]: val }));

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content ecm-modal-content"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="ecm-header">
          <div className="ecm-header-left">
            <div className="ecm-header-icon">
              <UserCog size={16} />
            </div>
            <div>
              <div className="ecm-header-title">Edit Customer Company</div>
              <div className="ecm-header-sub">Update company account details</div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="ecm-close-btn"
          >
            <X size={14} />
          </button>
        </div>

        {/* Body */}
        <div className="modal-body ecm-modal-body">
          {fetching ? (
            <div className="ecm-fetching">
              <Loader2 size={22} className="spin-icon ecm-fetching-spinner" />
              <div className="ecm-fetching-text">Loading company details...</div>
            </div>
          ) : (
            <form id="edit-customer-form" onSubmit={handleSubmit}>
              {error && (
                <div className="scan-progress-banner ecm-banner-error">
                  <AlertCircle size={14} /><span>{error}</span>
                </div>
              )}
              {success && (
                <div className="scan-progress-banner ecm-banner-success">
                  <CheckCircle2 size={14} /><span>Company updated successfully.</span>
                </div>
              )}

              <div className="modal-grid-2col">
                <div className="form-group">
                  <label className="form-label">Company Name *</label>
                  <input
                    type="text" className={`form-input${errors.companyName ? ' ecm-input-error' : ''}`}
                    placeholder="e.g. Acme Telecom Ltd"
                    value={form.companyName}
                    onChange={e => { set('companyName', e.target.value); setErrors(p => ({ ...p, companyName: '' })); }}
                  />
                  {errors.companyName && <span className="ecm-field-error">{errors.companyName}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label">GSTIN</label>
                  <input
                    type="text" className="form-input"
                    placeholder="e.g. 22AAAAA0000A1Z5"
                    value={form.gstin}
                    onChange={e => set('gstin', e.target.value)}
                  />
                </div>
              </div>

              <div className="modal-grid-2col">
                <div className="form-group">
                  <label className="form-label">Main Email *</label>
                  <input
                    type="email" className={`form-input${errors.mainContactEmail ? ' ecm-input-error' : ''}`}
                    placeholder="e.g. info@acmetelecom.co.uk"
                    value={form.mainContactEmail}
                    onChange={e => { set('mainContactEmail', e.target.value); setErrors(p => ({ ...p, mainContactEmail: '' })); }}
                  />
                  {errors.mainContactEmail && <span className="ecm-field-error">{errors.mainContactEmail}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label">Telephone *</label>
                  <PhoneInputWithCode
                    value={form.phone}
                    onChange={(val) => { set('phone', val); setErrors(p => ({ ...p, phone: '' })); }}
                    placeholder="121 496 0888"
                    hasError={Boolean(errors.phone)}
                  />
                  {errors.phone && <span className="ecm-field-error">{errors.phone}</span>}
                </div>
              </div>

              <div className="modal-grid-2col">
                <div className="form-group">
                  <label className="form-label">Website</label>
                  <input
                    type="text" className={`form-input${errors.website ? ' ecm-input-error' : ''}`}
                    placeholder="e.g. https://acmetelecom.co.uk"
                    value={form.website}
                    onChange={e => { set('website', e.target.value); setErrors(p => ({ ...p, website: '' })); }}
                  />
                  {errors.website && <span className="ecm-field-error">{errors.website}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select
                    className="form-select"
                    value={form.accountStatus}
                    onChange={e => set('accountStatus', e.target.value)}
                  >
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
                  value={form.street}
                  onChange={e => set('street', e.target.value)}
                />
              </div>

              <div className="modal-grid-2col">
                <div className="form-group">
                  <label className="form-label">City</label>
                  <input
                    type="text" className="form-input"
                    placeholder="e.g. London"
                    value={form.city}
                    onChange={e => set('city', e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">State / Province</label>
                  <input
                    type="text" className="form-input"
                    placeholder="e.g. Greater London"
                    value={form.state}
                    onChange={e => set('state', e.target.value)}
                  />
                </div>
              </div>

              <div className="modal-grid-2col">
                <div className="form-group ecm-form-group-no-mb">
                  <label className="form-label">Postal Code</label>
                  <input
                    type="text" className="form-input"
                    placeholder="e.g. EC1A 1BB"
                    value={form.postalCode}
                    onChange={e => set('postalCode', e.target.value)}
                  />
                </div>
                  <div className="form-group">
                    <label className="form-label">Country</label>
                    <input
                      type="text" className="form-input"
                      placeholder="e.g. United Kingdom"
                      value={form.country}
                      onChange={e => set('country', e.target.value)}
                    />
                  </div>
                </div>

                <div className="ecm-billing-section">
                  <div className="ecm-billing-title">
                    Billing Summary
                  </div>
                  <div className="modal-grid-2col">
                    <div className="form-group">
                      <label className="form-label">Billing per Month (₹)</label>
                      <input
                        type="number" min="0" step="0.01" className="form-input"
                        placeholder="e.g. 1500.00"
                        value={form.monthlyAmount}
                        onChange={e => set('monthlyAmount', e.target.value)}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Credit Period</label>
                      <input
                        type="text" className="form-input"
                        placeholder="e.g. 30 Days / Net 30"
                        value={form.creditPeriod}
                        onChange={e => set('creditPeriod', e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="modal-grid-2col">
                    <div className="form-group ecm-form-group-no-mb">
                      <label className="form-label">Billing Cycle (Billing Date)</label>
                      <input
                        type="date" className="form-input"
                        value={form.billingDate}
                        onChange={e => set('billingDate', e.target.value)}
                      />
                    </div>
                    <div className="form-group ecm-form-group-no-mb">
                      <label className="form-label">Due Date</label>
                      <input
                        type="date" className="form-input"
                        value={form.dueDate}
                        onChange={e => set('dueDate', e.target.value)}
                      />
                    </div>
                  </div>
                </div>
            </form>
          )}
        </div>

        {/* Footer */}
        <div className="modal-footer">
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
            Cancel
          </button>
          <button
            type="submit"
            form="edit-customer-form"
            className="btn btn-primary btn-sm"
            disabled={loading || fetching}
          >
            {loading
              ? <><Loader2 size={13} className="spin-icon" /><span>Saving...</span></>
              : <><Save size={13} /><span>Save Changes</span></>
            }
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditCustomerModal;

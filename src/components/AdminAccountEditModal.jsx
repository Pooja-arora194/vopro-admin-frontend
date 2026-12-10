import React, { useState, useEffect } from 'react';
import api from '../services/api';
import {
  X, Save, Building2, MapPin,
  CreditCard, AlertCircle, CheckCircle2, Loader2, Phone, Mail,
  Users, PlusCircle, Trash2, Edit2, Eye, EyeOff
} from 'lucide-react';
import LocationSelector from './LocationSelector';
import PhoneInputWithCode from './PhoneInputWithCode';
import '../styles/Modals.css';
import '../styles/AccountDetailsModal.css';
import '../styles/LocationSelector.css';

const isValidEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

const AdminAccountEditModal = ({ companyId, company: initialCompany, onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState(null);
  const [company, setCompany] = useState(initialCompany || null);
  const [contacts, setContacts] = useState([]);
  const [fieldErrors, setFieldErrors] = useState({});

  const [newContact, setNewContact] = useState({ name: '', position: '', email: '', password: '', phone: '', mobile: '' });
  const [editingContactId, setEditingContactId] = useState(null);
  const [contactSubmitting, setContactSubmitting] = useState(false);
  const [contactError, setContactError] = useState(null);
  const [showAddContact, setShowAddContact] = useState(false);
  const [newContactErrors, setNewContactErrors] = useState({});
  const [showContactPassword, setShowContactPassword] = useState(false);

  const [form, setForm] = useState({
    companyName: '', industry: '', registrationNumber: '', gstin: '', vatNumber: '', website: '',
    accountStatus: 'Active', servicePlan: '', renewalDate: '',
    street: '', city: '', state: '', postalCode: '', country: 'United Kingdom',
    phone: '', mainContactEmail: '',
    billingName: '', billingEmail: '', billingPhone: '', billingAddress: '',
    amountGbp: '', // Amount before VAT (GBP)
  });

  const populate = (c, ctcts = []) => {
    setCompany(c);
    setContacts(ctcts.filter(ct => !ct.isPrimaryContact));
    setForm({
      companyName: c.companyName || '',
      industry: c.industry || '',
      registrationNumber: c.registrationNumber || '',
      gstin: c.gstin || c.vatNumber || '',
      vatNumber: c.vatNumber || '',
      website: c.website || '',
      accountStatus: c.accountStatus || 'Active',
      servicePlan: c.servicePlan || '',
      renewalDate: c.renewalDate ? new Date(c.renewalDate).toISOString().split('T')[0] : '',
      street: c.address?.street || '',
      city: c.address?.city || '',
      state: c.address?.state || '',
      postalCode: c.address?.postalCode || '',
      country: c.address?.country || 'United Kingdom',
      phone: c.phone || '',
      mainContactEmail: c.mainContactEmail || '',
      billingName: c.billingContact?.name || '',
      billingEmail: c.billingContact?.email || '',
      billingPhone: c.billingContact?.phone || '',
      billingAddress: c.billingContact?.address || '',
    });
  };

  useEffect(() => {
    const tid = companyId || initialCompany?._id;
    if (!tid) { setFetching(false); return; }
    setFetching(true);
    api.get(`/admin/companies/${tid}`)
      .then(r => { if (r.data.success) populate(r.data.company, r.data.contacts || []); })
      .catch(err => setError(err.response?.data?.message || 'Failed to load.'))
      .finally(() => setFetching(false));
  }, [companyId]);

  const set = (field, val) => {
    setForm(p => ({ ...p, [field]: val }));
    if (fieldErrors[field]) setFieldErrors(p => ({ ...p, [field]: null }));
  };

  /* ── Validate main form ── */
  const validate = () => {
    const errs = {};
    if (!form.companyName.trim()) errs.companyName = 'Company name is required.';
    if (!form.phone.trim()) errs.phone = 'Telephone is required.';
    if (!form.mainContactEmail.trim()) errs.mainContactEmail = 'Main email is required.';

    // Format checks
    if (form.mainContactEmail && !isValidEmail(form.mainContactEmail)) errs.mainContactEmail = 'Enter a valid email address.';
    if (form.billingEmail && !isValidEmail(form.billingEmail)) errs.billingEmail = 'Enter a valid billing email address.';
    if (form.website && !/^https?:\/\/[^\s$.?#].[^\s]*$/i.test(form.website)) errs.website = 'Enter a valid URL (include http/https).';
    if (form.phone && !/^[\d\s+\-()]{7,20}$/.test(form.phone.trim())) errs.phone = 'Enter a valid telephone number.';
    if (form.billingPhone && !/^[\d\s+\-()]{7,20}$/.test(form.billingPhone.trim())) errs.billingPhone = 'Enter a valid billing phone number.';
    return errs;
  };


  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    console.log(errs, "xznbczbcxz")
    if (Object.keys(errs).length) { setFieldErrors(errs); return; }
    setLoading(true);
    setError(null);
    const tid = companyId || company?._id;
    try {
      const res = await api.put(`/admin/companies/${tid}`, {
        companyName: form.companyName,
        industry: form.industry,
        registrationNumber: form.registrationNumber,
        gstin: form.gstin,
        vatNumber: form.gstin || form.vatNumber,
        website: form.website,
        accountStatus: form.accountStatus,
        servicePlan: form.servicePlan,
        renewalDate: form.renewalDate,
        street: form.street,
        city: form.city,




        state: form.state,
        postalCode: form.postalCode,
        country: form.country,
        phone: form.phone,
        mainContactEmail: form.mainContactEmail,
        billingName: form.billingName,
        billingEmail: form.billingEmail,
        billingPhone: form.billingPhone,
        billingAddress: form.billingAddress,
      });
      if (res.data.success) {
        if (onSuccess) onSuccess(res.data.company);
        setTimeout(() => onClose(), 800);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update.');
    } finally {
      setLoading(false);
    }
  };

  /* ── Add contact validation ── */
  const validateNewContact = () => {
    const errs = {};
    if (!newContact.name.trim()) errs.name = 'Full name is required.';
    if (!newContact.email.trim()) errs.email = 'Email is required.';
    else if (!isValidEmail(newContact.email)) errs.email = 'Enter a valid email address.';
    if (!newContact.password || newContact.password.trim().length < 6) {
      errs.password = 'Password (min 6 chars) is required.';
    }
    return errs;
  };

  const handleAddContact = async () => {
    const errs = validateNewContact();
    if (Object.keys(errs).length) { setNewContactErrors(errs); return; }
    setContactSubmitting(true);
    setContactError(null);
    const tid = companyId || company?._id;
    try {
      if (editingContactId) {
        const payload = {
          name: newContact.name.trim(),
          position: newContact.position.trim(),
          jobTitle: newContact.position.trim(),
          email: newContact.email.trim(),
          password: newContact.password.trim(),
          phone: newContact.phone.trim(),
          mobile: newContact.mobile.trim(),
        };
        const res = await api.put(`/companies/${tid}/contacts/${editingContactId}`, payload);
        if (res.data.success) {
          setContacts(prev => prev.map(c => String(c._id) === String(editingContactId) ? res.data.contact : c));
          setNewContact({ name: '', position: '', email: '', password: '', phone: '', mobile: '' });
          setEditingContactId(null);
          setNewContactErrors({});
        }
      } else {
        const res = await api.post(`/companies/${tid}/contacts`, {
          name: newContact.name.trim(),
          position: newContact.position.trim(),
          jobTitle: newContact.position.trim(),
          email: newContact.email.trim(),
          password: newContact.password.trim(),
          phone: newContact.phone.trim(),
          mobile: newContact.mobile.trim(),
          role: 'customer_user',
        });
        if (res.data.success) {
          setContacts(prev => [...prev, res.data.contact]);
          setNewContact({ name: '', position: '', email: '', password: '', phone: '', mobile: '' });
          setNewContactErrors({});
          setShowAddContact(false);
        }
      }
    } catch (err) {
      setContactError(err.response?.data?.message || `Failed to ${editingContactId ? 'update' : 'add'} contact.`);
    } finally {
      setContactSubmitting(false);
    }
  };

  const startEditContact = (c) => {
    setEditingContactId(c._id);
    setNewContact({
      name: c.name || '',
      position: c.jobTitle || '',
      email: c.email || '',
      password: c.adminSetPassword || '',
      phone: c.phone || '',
      mobile: c.mobile || '',
    });
    setNewContactErrors({});
    setContactError(null);
  };

  const cancelEditContact = () => {
    setEditingContactId(null);
    setNewContact({ name: '', position: '', email: '', phone: '', mobile: '' });
    setNewContactErrors({});
    setContactError(null);
  };

  const handleDeleteContact = async (contactId) => {
    if (!contactId) return;
    setContactError(null);
    const tid = companyId || company?._id;
    try {
      await api.delete(`/companies/${tid}/contacts/${contactId}`);
      setContacts(prev => prev.filter(c => String(c._id) !== String(contactId)));
    } catch (err) {
      setContactError(err.response?.data?.message || 'Failed to delete contact.');
    }
  };

  const inputClass = (field) => `form-input${fieldErrors[field] ? ' accd-input-error-ring' : ''}`;

  const errText = (field) => fieldErrors[field]
    ? <div className="accd-field-error">{fieldErrors[field]}</div>
    : null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content accd-modal-720" onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div className="modal-header">
          <div className="accd-header-left">
            <div className="modal-header-icon-box accd-header-icon-purple">
              <Building2 size={17} />
            </div>
            <div>
              <div className="accd-header-title">Edit Account Details</div>
              <div className="accd-header-sub">Update company, address, contact and billing info</div>
            </div>
          </div>
          <button className="btn-close" onClick={onClose}><X size={16} /></button>
        </div>

        {/* Body */}
        <div className="accd-modal-body">
          {fetching ? (
            <div className="accd-fetching">
              <Loader2 size={22} className="spin-icon" /><span>Loading...</span>
            </div>
          ) : (
            <form id="edit-account-form" onSubmit={handleSubmit}>
              {error && <div className="acc-details-banner acc-banner-error accd-mb-16"><AlertCircle size={14} /><span>{error}</span></div>}

              {/* ── COMPANY ── */}
              <div>
                <div className="acc-section-title accd-mb-12"><Building2 size={14} color="#6D2CF9" /><span>Company Information</span></div>
                <div className="accd-grid-3col">
                  <div className="form-group">
                    <label className="form-label">Company Name *</label>
                    <input type="text" className={inputClass('companyName')} placeholder="e.g. Acme Telecom Ltd"
                      value={form.companyName}
                      onChange={e => set('companyName', e.target.value)} />
                    {errText('companyName')}
                  </div>
                  <div className="form-group">
                    <label className="form-label">GSTIN</label>
                    <input type="text" className={inputClass('gstin')} placeholder="e.g. 22AAAAA0000A1Z5"
                      value={form.gstin} onChange={e => set('gstin', e.target.value)} />
                    {errText('gstin')}
                  </div>
                  <div className="form-group">
                    <label className="form-label">Website</label>
                    <input type="text" className={inputClass('website')} placeholder="e.g. https://company.co.uk"
                      value={form.website} onChange={e => set('website', e.target.value)} />
                    {errText('website')}
                  </div>
                  <div className="form-group">
                    <label className="form-label">Telephone *</label>
                    <input type="text" className={inputClass('phone')} placeholder="+44 20 7946 0000"
                      value={form.phone} onChange={e => set('phone', e.target.value)} />
                    {errText('phone')}
                  </div>
                  <div className="form-group accd-col-span-2">
                    <label className="form-label">Main Email *</label>
                    <input type="email" className={inputClass('mainContactEmail')} placeholder="e.g. info@company.co.uk"
                      value={form.mainContactEmail}
                      onChange={e => set('mainContactEmail', e.target.value)} />
                    {errText('mainContactEmail')}
                  </div>
                </div>
              </div>

              {/* ── ADDRESS ── */}
              <div className="accd-section-divider-mb">
                <div className="acc-section-title accd-mb-12"><MapPin size={14} color="#6D2CF9" /><span>Company Address</span></div>
                <div className="accd-grid-3col">
                  <div className="form-group accd-col-span-2">
                    <label className="form-label">Street Address</label>
                    <input type="text" className={inputClass('street')} placeholder="e.g. 12 Corporate Way"
                      value={form.street} onChange={e => set('street', e.target.value)} />
                    {errText('street')}
                  </div>
                  <div className="form-group">
                    <label className="form-label">Postal Code</label>
                    <input type="text" className="form-input" placeholder="e.g. EC1A 1BB"
                      value={form.postalCode} onChange={e => set('postalCode', e.target.value)} />
                  </div>
                </div>
                <LocationSelector
                  country={form.country} state={form.state} city={form.city}
                  onCountryChange={(name) => set('country', name)}
                  onStateChange={(name) => set('state', name)}
                  onCityChange={(name) => set('city', name)}
                />
              </div>

              {/* ── ASSIGNED CONTACTS ── */}
              <div className="accd-section-divider">
                <div className="accd-contacts-title-row">
                  <div className="acc-section-title accd-no-mb">
                    <Users size={14} color="#06B6D4" /><span>Assigned Contacts ({contacts.length})</span>
                  </div>
                </div>

                {contactError && <div className="acc-details-banner acc-banner-error accd-mb-10"><AlertCircle size={14} /><span>{contactError}</span></div>}

                {/* Add contact form — always visible */}
                <div className="accd-contact-form-box accd-mb-14">
                  <div className="accd-grid-3col accd-mb-10">
                    <div className="form-group">
                      <label className="form-label">Name *</label>
                      <input type="text" className={`form-input${newContactErrors.name ? ' accd-input-error' : ''}`} placeholder="e.g. David Clarke"
                        value={newContact.name}
                        onChange={e => { setNewContact(p => ({ ...p, name: e.target.value })); setNewContactErrors(p => ({ ...p, name: null })); }} />
                      {newContactErrors.name && <div className="accd-field-error">{newContactErrors.name}</div>}
                    </div>
                    <div className="form-group">
                      <label className="form-label">Position</label>
                      <input type="text" className="form-input" placeholder="e.g. Manager, HR, CEO"
                        value={newContact.position}
                        onChange={e => setNewContact(p => ({ ...p, position: e.target.value }))} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Email *</label>
                      <input type="email" className={`form-input${newContactErrors.email ? ' accd-input-error' : ''}`} placeholder="e.g. david@company.co.uk"
                        value={newContact.email}
                        onChange={e => { setNewContact(p => ({ ...p, email: e.target.value })); setNewContactErrors(p => ({ ...p, email: null })); }} />
                      {newContactErrors.email && <div className="accd-field-error">{newContactErrors.email}</div>}
                    </div>
                    <div className="form-group">
                      <label className="form-label">Login Password *</label>
                      <div className="accd-pw-wrap">
                        <input
                          type={showContactPassword ? 'text' : 'password'}
                          className={`form-input accd-pw-input${newContactErrors.password ? ' accd-input-error' : ''}`}
                          placeholder="Min 6 characters"
                          value={newContact.password}
                          onChange={e => { setNewContact(p => ({ ...p, password: e.target.value })); setNewContactErrors(p => ({ ...p, password: null })); }}
                        />
                        <button
                          type="button"
                          onClick={() => setShowContactPassword(v => !v)}
                          className="accd-pw-toggle"
                          title={showContactPassword ? 'Hide password' : 'Show password'}
                        >
                          {showContactPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                        </button>
                      </div>
                      {newContactErrors.password && <div className="accd-field-error">{newContactErrors.password}</div>}
                    </div>
                    <div className="form-group">
                      <label className="form-label">Telephone</label>
                      <PhoneInputWithCode
                        value={newContact.phone}
                        onChange={(val) => setNewContact(p => ({ ...p, phone: val }))}
                        placeholder="20 7946 0000"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Mobile</label>
                      <PhoneInputWithCode
                        value={newContact.mobile}
                        onChange={(val) => setNewContact(p => ({ ...p, mobile: val }))}
                        placeholder="7700 900077"
                      />
                    </div>
                  </div>
                  <div className="accd-actions-row">
                    <button type="button" className="btn btn-primary btn-sm" disabled={contactSubmitting} onClick={handleAddContact}>
                      {contactSubmitting
                        ? <><Loader2 size={13} className="spin-icon" /><span>{editingContactId ? 'Updating...' : 'Adding...'}</span></>
                        : <><PlusCircle size={13} /><span>{editingContactId ? 'Update Contact' : 'Add Contact'}</span></>}
                    </button>
                    {editingContactId && (
                      <button type="button" className="btn btn-secondary btn-sm" onClick={cancelEditContact}>Cancel</button>
                    )}
                  </div>
                </div>

                {/* Contacts list */}
                {contacts.length > 0 && (
                  <div className="acc-contacts-list">
                    {contacts.map(c => (
                      <div key={c._id} className="acc-contact-row">
                        <div className="acc-contact-info">
                          <div className="acc-contact-name">
                            {c.name}
                            {c.jobTitle && <span className="accd-contact-jobtitle">({c.jobTitle})</span>}
                          </div>
                          <div className="acc-contact-meta">
                            <Mail size={11} /><span>{c.email}</span>
                            {c.phone && <><Phone size={11} /><span>Tel: {c.phone}</span></>}
                            {c.mobile && <><Phone size={11} /><span>Mob: {c.mobile}</span></>}
                          </div>
                        </div>
                        <div className="accd-contact-actions">
                          <button type="button" className="btn btn-secondary btn-sm accd-btn-edit-contact" onClick={() => startEditContact(c)} title="Edit contact">
                            <Edit2 size={13} className="accd-icon-purple" />
                          </button>
                          <button type="button" className="acc-contact-delete" onClick={() => handleDeleteContact(c._id)} title="Remove contact">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </form>
          )}
        </div>

        {/* Footer */}
        <div className="modal-footer">
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>Cancel</button>
          <button type="submit" form="edit-account-form" className="btn btn-primary btn-sm" disabled={loading || fetching}>
            {loading ? <><Loader2 size={14} className="spin-icon" /><span>Saving...</span></> : <><Save size={14} /><span>Save Changes</span></>}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminAccountEditModal;

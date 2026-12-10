import React, { useState, useEffect } from 'react';
import api from '../services/api';
import {
  X, Phone, Mail, Users, PlusCircle, AlertCircle,
  Loader2, Trash2, Edit2, Eye, EyeOff
} from 'lucide-react';
import PhoneInputWithCode from './PhoneInputWithCode';
import '../styles/AdminAccountModal.css';
import '../styles/Modals.css';
import '../styles/AccountDetailsModal.css';

const isValidEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

const emptyContact = { name: '', position: '', email: '', password: '', phone: '', mobile: '' };

const AdminAccountDetailsModal = ({ companyId, company: initialCompany, initialContact = null, onClose, onSuccess }) => {
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState(null);
  const [company, setCompany] = useState(initialCompany || null);
  const [contacts, setContacts] = useState([]);

  const [newContact, setNewContact] = useState(emptyContact);
  const [editingContactId, setEditingContactId] = useState(null);
  const [contactSubmitting, setContactSubmitting] = useState(false);
  const [contactError, setContactError] = useState(null);
  const [newContactErrors, setNewContactErrors] = useState({});
  const [showContactPassword, setShowContactPassword] = useState(false);

  useEffect(() => {
    if (initialContact) {
      startEditContact(initialContact);
    } else {
      cancelEditContact();
    }
  }, [initialContact]);

  useEffect(() => {
    const tid = companyId || initialCompany?._id;
    if (!tid) { setFetching(false); return; }
    setFetching(true);
    api.get(`/admin/companies/${tid}`)
      .then(r => {
        if (r.data.success) {
          setCompany(r.data.company);
          setContacts(r.data.contacts?.filter(ct => !ct.isPrimaryContact) || []);
        }
      })
      .catch(err => setError(err.response?.data?.message || 'Failed to load contacts.'))
      .finally(() => setFetching(false));
  }, [companyId]);

  const validateContact = () => {
    const errs = {};
    if (!newContact.name.trim()) errs.name = 'Name is required.';
    if (!newContact.email.trim()) errs.email = 'Email is required.';
    else if (!isValidEmail(newContact.email)) errs.email = 'Enter a valid email address.';
    if (!newContact.password || newContact.password.trim().length < 6) {
      errs.password = 'Password (min 6 chars) is required.';
    }
    return errs;
  };

  const handleSaveContact = async () => {
    const errs = validateContact();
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
          setNewContact(emptyContact);
          setEditingContactId(null);
          setNewContactErrors({});
          if (onSuccess) onSuccess(company);
          onClose();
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
          setNewContact(emptyContact);
          setNewContactErrors({});
          if (onSuccess) onSuccess(company);
          onClose();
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
    setNewContact(emptyContact);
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
      if (String(editingContactId) === String(contactId)) cancelEditContact();
      if (onSuccess) onSuccess(company);
    } catch (err) {
      setContactError(err.response?.data?.message || 'Failed to delete contact.');
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content accd-modal-680" onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div className="modal-header">
          <div className="accd-header-left">
            <div className="modal-header-icon-box accd-header-icon-purple">
              <Users size={17} />
            </div>
            <div>
              <div className="accd-header-title">Assigned Contacts</div>
              <div className="accd-header-sub">
                {company?.companyName ? `Manage contacts for ${company.companyName}` : 'Add and manage company contacts'}
              </div>
            </div>
          </div>
          <button className="btn-close" onClick={onClose}><X size={16} /></button>
        </div>

        {/* Body */}
        <div className="accd-modal-body">
          {fetching ? (
            <div className="accd-fetching">
              <Loader2 size={22} className="spin-icon" /><span>Loading contacts...</span>
            </div>
          ) : (
            <>
              {error && <div className="acc-details-banner acc-banner-error accd-mb-14"><AlertCircle size={14} /><span>{error}</span></div>}
              {contactError && <div className="acc-details-banner acc-banner-error accd-mb-12"><AlertCircle size={14} /><span>{contactError}</span></div>}

              {/* Add / Edit Contact Form */}
              <div className="accd-contact-form-box">
                <div className="accd-contact-form-title">
                  {editingContactId ? 'Edit Contact' : 'Add New Contact'}
                </div>
                <div className="accd-grid-3col accd-mb-12">
                  <div className="form-group accd-no-mb">
                    <label className="form-label">Name *</label>
                    <input type="text" className={`form-input${newContactErrors.name ? ' accd-input-error' : ''}`} placeholder="e.g. David Clarke"
                      value={newContact.name}
                      onChange={e => { setNewContact(p => ({ ...p, name: e.target.value })); setNewContactErrors(p => ({ ...p, name: null })); }} />
                    {newContactErrors.name && <div className="accd-field-error">{newContactErrors.name}</div>}
                  </div>
                  <div className="form-group accd-no-mb">
                    <label className="form-label">Position</label>
                    <input type="text" className="form-input" placeholder="e.g. Manager, HR, CEO"
                      value={newContact.position}
                      onChange={e => setNewContact(p => ({ ...p, position: e.target.value }))} />
                  </div>
                  <div className="form-group accd-no-mb">
                    <label className="form-label">Email *</label>
                    <input type="email" className={`form-input${newContactErrors.email ? ' accd-input-error' : ''}`} placeholder="e.g. david@company.co.uk"
                      value={newContact.email}
                      onChange={e => { setNewContact(p => ({ ...p, email: e.target.value })); setNewContactErrors(p => ({ ...p, email: null })); }} />
                    {newContactErrors.email && <div className="accd-field-error">{newContactErrors.email}</div>}
                  </div>
                  <div className="form-group accd-no-mb">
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
                  <div className="form-group accd-no-mb">
                    <label className="form-label">Telephone</label>
                    <PhoneInputWithCode
                      value={newContact.phone}
                      onChange={(val) => setNewContact(p => ({ ...p, phone: val }))}
                      placeholder="20 7946 0000"
                    />
                  </div>
                  <div className="form-group accd-no-mb">
                    <label className="form-label">Mobile</label>
                    <PhoneInputWithCode
                      value={newContact.mobile}
                      onChange={(val) => setNewContact(p => ({ ...p, mobile: val }))}
                      placeholder="7700 900077"
                    />
                  </div>
                </div>
                <div className="accd-actions-row">
                  <button type="button" className="btn btn-primary btn-sm" disabled={contactSubmitting} onClick={handleSaveContact}>
                    {contactSubmitting
                      ? <><Loader2 size={13} className="spin-icon" /><span>{editingContactId ? 'Updating...' : 'Adding...'}</span></>
                      : <><PlusCircle size={13} /><span>{editingContactId ? 'Update Contact' : 'Add Contact'}</span></>}
                  </button>
                  {editingContactId && (
                    <button type="button" className="btn btn-secondary btn-sm" onClick={cancelEditContact}>
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="modal-footer">
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
};

export default AdminAccountDetailsModal;

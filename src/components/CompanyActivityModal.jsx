import React, { useEffect, useState } from 'react';
import { X, History, Clock, User, Loader2 } from 'lucide-react';
import api from '../services/api';
import '../styles/Modals.css';
import '../styles/AdminSharedComponents.css';

const getActivityBadgeInfo = (actionType) => {
  switch (actionType) {
    case 'DOCUMENT_UPLOADED':
    case 'DOCUMENT_STATUS_CHANGED':
      return { badgeClass: 'badge-act-doc',     label: 'Document' };
    case 'CUSTOMER_FILE_RECEIVED':
    case 'FILE_SCAN_COMPLETED':
      return { badgeClass: 'badge-act-file',    label: 'File Received' };
    case 'INVOICE_ADDED':
    case 'INVOICE_STATUS_UPDATED':
    case 'INVOICE_UPDATED':
      return { badgeClass: 'badge-act-invoice', label: 'Invoice' };
    case 'CONTACT_INFO_CHANGED':
      return { badgeClass: 'badge-act-contact', label: 'Contact Changed' };
    case 'INTERNAL_NOTE_ADDED':
    case 'INTERNAL_NOTE_AMENDED':
    case 'INTERNAL_NOTE_DELETED':
      return { badgeClass: 'badge-act-note',    label: 'Internal Note' };
    case 'USER_CREATED':
    case 'USER_UPDATED':
      return { badgeClass: 'badge-act-user',    label: 'User' };
    default:
      return { badgeClass: 'badge-act-general', label: actionType ? actionType.replace(/_/g, ' ') : 'Activity' };
  }
};

const CompanyActivityModal = ({ company, onClose }) => {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await api.get(`/activities?companyId=${company._id}`);
        if (res.data.success) setActivities(res.data.activities || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [company._id]);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content admsc-activity-modal-content" onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div className="modal-header">
          <div className="admsc-modal-title-row">
            <div className="modal-header-icon-box admsc-icon-box-purple">
              <History size={18} />
            </div>
            <div>
              <h3 className="admsc-activity-title">Activity History</h3>
              <p className="admsc-activity-subtitle">
                {(() => { const n = company.primaryUserName || company.companyName || ''; return n ? n.charAt(0).toUpperCase() + n.slice(1) : ''; })()}
              </p>
            </div>
          </div>
          <button className="modal-close-btn" onClick={onClose}><X size={16} /></button>
        </div>

        {/* Body */}
        <div className="modal-body admsc-activity-body">
          {loading ? (
            <div className="admsc-activity-loading">
              <Loader2 size={16} className="spin-icon" color="#6D2CF9" />
              <span>Loading activity...</span>
            </div>
          ) : activities.length === 0 ? (
            <div className="admsc-activity-empty">
              <History size={32} className="admsc-activity-empty-icon" />
              <div className="admsc-activity-empty-text">No activity yet</div>
            </div>
          ) : (
            <div className="admsc-timeline">
              {/* vertical line */}
              <div className="admsc-timeline-line" />

              {activities.map((act, i) => {
                const info = getActivityBadgeInfo(act.actionType);
                return (
                  <div key={act._id || i} className="admsc-timeline-item">
                    {/* dot */}
                    <div className="admsc-timeline-dot">
                      <div className="admsc-timeline-dot-inner" />
                    </div>

                    {/* content */}
                    <div className="admsc-flex-1">
                      <div className="admsc-timeline-header">
                        <span className={`admin-timeline-badge ${info.badgeClass}`}>{info.label}</span>
                        <span className="admsc-timeline-time">
                          <Clock size={10} />
                          {new Date(act.createdAt).toLocaleString()}
                        </span>
                      </div>
                      {act.description && (
                        <div className="admsc-timeline-desc">
                          {act.description}
                        </div>
                      )}
                      {act.performedBy?.name && (
                        <div className="admsc-timeline-actor">
                          <User size={10} />
                          {act.performedBy.name}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="modal-footer">
          <button className="btn btn-secondary btn-sm" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
};

export default CompanyActivityModal;

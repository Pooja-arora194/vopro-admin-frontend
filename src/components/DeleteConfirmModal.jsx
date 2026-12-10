import React from 'react';
import { Trash2, X } from 'lucide-react';
import '../styles/AdminSharedComponents.css';

const DeleteConfirmModal = ({ title, subtitle, message, itemName, onConfirm, onCancel, customerName }) => {
  // Support both old (customerName) and new (itemName) prop
  const displayName = itemName || customerName || '';
  const displayTitle = title || 'Delete';
  const displaySubtitle = subtitle || 'This action cannot be undone';
  const displayMessage = message || `Are you sure you want to delete`;

  return (
    <div
      onClick={onCancel}
      className="admsc-del-overlay"
    >
      <div
        onClick={e => e.stopPropagation()}
        className="admsc-del-card"
      >
        {/* Header */}
        <div className="admsc-del-header">
          <div className="admsc-modal-title-row">
            <div className="admsc-del-icon-box">
              <Trash2 size={15} color="#EF4444" />
            </div>
            <div>
              <div className="admsc-del-title">
                {displayTitle}
              </div>
              <div className="admsc-del-subtitle">
                {displaySubtitle}
              </div>
            </div>
          </div>
          <button
            onClick={onCancel}
            className="admsc-del-close-btn"
          >
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="admsc-del-body">
          <div className="admsc-del-message">
            {displayMessage}{' '}
            {displayName && (
              <strong className="admsc-del-item-name">"{displayName}"</strong>
            )}
            ?
          </div>
        </div>

        {/* Footer */}
        <div className="admsc-del-footer">
          <button
            onClick={onCancel}
            className="admsc-del-cancel-btn"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="admsc-del-confirm-btn"
          >
            <Trash2 size={13} />
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteConfirmModal;

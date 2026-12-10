import React, { useEffect } from 'react';
import { CheckCircle2, Trash2, AlertCircle, X } from 'lucide-react';
import '../styles/AdminSharedComponents.css';

const icons = {
  success: <CheckCircle2 size={16} />,
  delete:  <Trash2 size={16} />,
  error:   <AlertCircle size={16} />,
};

const toastTypeClass = {
  success: 'admsc-toast-success',
  delete:  'admsc-toast-delete',
  error:   'admsc-toast-error',
};

const Toast = ({ message, type = 'success', onClose }) => {
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(onClose, 3200);
    return () => clearTimeout(t);
  }, [message]);

  if (!message) return null;

  const variantClass = toastTypeClass[type] || toastTypeClass.success;

  return (
    <div className={`admsc-toast ${variantClass}`}>
      <span className="admsc-shrink-0">{icons[type]}</span>
      <span className="admsc-flex-1">{message}</span>
      <button onClick={onClose} className="admsc-toast-close">
        <X size={14} />
      </button>
    </div>
  );
};

export default Toast;

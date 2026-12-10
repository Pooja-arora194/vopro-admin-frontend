import React from 'react';
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  ShieldCheck,
  ShieldAlert,
  Loader2,
  FileCheck
} from 'lucide-react';
import '../styles/AdminSharedComponents.css';

const StatusBadge = ({ status, type = 'general' }) => {
  if (!status) return null;

  const normalized = status.toLowerCase();

  const dot = <span className="admsc-badge-dot" />;

  if (['active', 'paid', 'clean', 'signed'].includes(normalized)) {
    return <span className="badge badge-paid admsc-badge-nowrap">{dot}{status}</span>;
  }

  if (['due', 'pending', 'scanning', 'under review', 'pending verification'].includes(normalized)) {
    return <span className="badge badge-due admsc-badge-nowrap">
      {normalized === 'scanning' ? <Loader2 size={11} className="spin-icon admsc-badge-loader" /> : dot}
      {status}
    </span>;
  }

  if (['overdue', 'suspended', 'quarantined', 'cancelled', 'inactive'].includes(normalized)) {
    return <span className="badge badge-overdue admsc-badge-nowrap">{dot}{status}</span>;
  }

  return <span className="badge badge-neutral admsc-badge-nowrap">{dot}{status}</span>;
};

export default StatusBadge;

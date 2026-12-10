import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../services/api';
import {
  History,
  Clock,
  User,
  Building2,
  Search,
  FileText,
  Inbox,
  Receipt,
  StickyNote,
  Users,
  Lock,
  Loader2,
  Calendar,
  Layers,
  Filter
} from 'lucide-react';
import '../styles/AdminCompanyDetails.css';
import '../styles/AdminActivityPage.css';

const AdminActivityPage = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCompId = searchParams.get('companyId') || 'All';
  const initialActionType = searchParams.get('actionType') || 'All';

  const [companies, setCompanies] = useState([]);
  const [selectedCompId, setSelectedCompId] = useState(initialCompId);
  const [selectedActionType, setSelectedActionType] = useState(initialActionType);
  const [searchTerm, setSearchTerm] = useState('');

  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch companies for dropdown filter
  useEffect(() => {
    api.get('/admin/companies')
      .then(res => {
        if (res.data.success && res.data.companies?.length > 0) {
          setCompanies(res.data.companies);
        }
      })
      .catch(err => console.error('Failed to load companies for filter:', err));
  }, []);

  // Fetch chronological activities
  const fetchActivities = async () => {
    try {
      setLoading(true);
      const params = [];
      if (selectedCompId && selectedCompId !== 'All') {
        params.push(`companyId=${selectedCompId}`);
      }
      if (selectedActionType && selectedActionType !== 'All') {
        params.push(`actionType=${selectedActionType}`);
      }
      if (searchTerm.trim()) {
        params.push(`search=${encodeURIComponent(searchTerm.trim())}`);
      }

      const endpoint = '/activities' + (params.length ? `?${params.join('&')}` : '');
      const res = await api.get(endpoint);
      if (res.data.success) {
        setActivities(res.data.activities || []);
      }
    } catch (err) {
      console.error('Failed to retrieve activity history:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActivities();
  }, [selectedCompId, selectedActionType, searchTerm]);

  // Statistics calculation
  const totalEvents = activities.length;
  const docEventsCount = activities.filter(a => a.actionType === 'DOCUMENT_UPLOADED' || a.actionType === 'CUSTOMER_FILE_RECEIVED' || a.actionType === 'DOCUMENT_STATUS_CHANGED').length;
  const invoiceEventsCount = activities.filter(a => a.actionType?.includes('INVOICE')).length;
  const noteEventsCount = activities.filter(a => a.actionType?.includes('INTERNAL_NOTE')).length;

  const getActivityBadgeInfo = (actionType) => {
    switch (actionType) {
      case 'DOCUMENT_UPLOADED':
      case 'DOCUMENT_STATUS_CHANGED':
        return {
          icon: <FileText size={13} />,
          badgeClass: 'badge-act-doc',
          markerClass: 'marker-doc',
          label: 'Document Uploaded'
        };
      case 'CUSTOMER_FILE_RECEIVED':
      case 'FILE_SCAN_COMPLETED':
        return {
          icon: <Inbox size={13} />,
          badgeClass: 'badge-act-file',
          markerClass: 'marker-file',
          label: 'Customer File Received'
        };
      case 'INVOICE_ADDED':
      case 'INVOICE_STATUS_UPDATED':
      case 'INVOICE_UPDATED':
        return {
          icon: <Receipt size={13} />,
          badgeClass: 'badge-act-invoice',
          markerClass: 'marker-invoice',
          label: 'Invoice Added'
        };
      case 'CONTACT_INFO_CHANGED':
        return {
          icon: <Building2 size={13} />,
          badgeClass: 'badge-act-contact',
          markerClass: 'marker-contact',
          label: 'Contact Info Changed'
        };
      case 'INTERNAL_NOTE_ADDED':
      case 'INTERNAL_NOTE_AMENDED':
      case 'INTERNAL_NOTE_DELETED':
        return {
          icon: <StickyNote size={13} />,
          badgeClass: 'badge-act-note',
          markerClass: 'marker-note',
          label: 'Internal Note Added'
        };
      case 'USER_CREATED':
      case 'USER_UPDATED':
        return {
          icon: <User size={13} />,
          badgeClass: 'badge-act-user',
          markerClass: 'marker-user',
          label: 'Customer User Created/Amended'
        };
      default:
        return {
          icon: <History size={13} />,
          badgeClass: 'badge-act-general',
          markerClass: 'marker-doc',
          label: actionType ? actionType.replace(/_/g, ' ') : 'Account Activity'
        };
    }
  };

  return (
    <div className="page-container">
      {/* Header Bar */}
      <div className="page-header-row admact-header-row">
        <div>
          <div className="admact-title-row">
            <h1 className="admact-page-title">
              Account Activity History
            </h1>
            <span className="admact-count-pill">
              {totalEvents} Recorded Events
            </span>
          </div>
          <p className="admact-page-subtitle">
            Chronological audit history of important customer account activity: documents, files, invoices, contact updates, notes and users.
          </p>
        </div>
      </div>

      {/* Summary Metric Cards */}
      <div className="admact-stats-grid">
        <div className="vopro-card admact-stat-card">
          <div className="admact-stat-icon admact-stat-icon-purple">
            <History size={18} />
          </div>
          <div>
            <div className="admact-stat-val admact-stat-val-main">
              {totalEvents}
            </div>
            <div className="admact-stat-label">
              Total Activities
            </div>
          </div>
        </div>

        <div className="vopro-card admact-stat-card">
          <div className="admact-stat-icon admact-stat-icon-cyan">
            <FileText size={18} />
          </div>
          <div>
            <div className="admact-stat-val admact-stat-val-cyan">
              {docEventsCount}
            </div>
            <div className="admact-stat-label">
              Documents & Files
            </div>
          </div>
        </div>

        <div className="vopro-card admact-stat-card">
          <div className="admact-stat-icon admact-stat-icon-mint">
            <Receipt size={18} />
          </div>
          <div>
            <div className="admact-stat-val admact-stat-val-mint">
              {invoiceEventsCount}
            </div>
            <div className="admact-stat-label">
              Invoices Generated
            </div>
          </div>
        </div>

        <div className="vopro-card admact-stat-card">
          <div className="admact-stat-icon admact-stat-icon-peach">
            <StickyNote size={18} />
          </div>
          <div>
            <div className="admact-stat-val admact-stat-val-peach">
              {noteEventsCount}
            </div>
            <div className="admact-stat-label">
              Private Notes & Audit
            </div>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="vopro-card admact-filter-card">
        <div className="admact-filter-bar">
          <div className="admact-filters-left">
            {/* Customer Account Selector */}
            <div className="admact-company-select-wrap">
              <Building2 size={15} color="#6D2CF9" />
              <select
                className="form-select admact-filter-select admact-filter-company"
                value={selectedCompId}
                onChange={(e) => {
                  setSelectedCompId(e.target.value);
                  if (e.target.value === 'All') {
                    searchParams.delete('companyId');
                  } else {
                    searchParams.set('companyId', e.target.value);
                  }
                  setSearchParams(searchParams);
                }}
              >
                <option value="All">All Customer Accounts</option>
                {companies.map((comp) => (
                  <option key={comp._id} value={comp._id}>
                    {comp.primaryUserName || comp.billingContact?.name || comp.companyName} ({comp.accountNumber})
                  </option>
                ))}
              </select>
            </div>

            {/* Event Action Type Filter */}
            <select
              className="form-select admact-filter-select admact-filter-action"
              value={selectedActionType}
              onChange={(e) => {
                setSelectedActionType(e.target.value);
                if (e.target.value === 'All') {
                  searchParams.delete('actionType');
                } else {
                  searchParams.set('actionType', e.target.value);
                }
                setSearchParams(searchParams);
              }}
            >
              <option value="All">All Activity Types</option>
              <option value="DOCUMENT_UPLOADED">Document Uploaded</option>
              <option value="CUSTOMER_FILE_RECEIVED">Customer File Received</option>
              <option value="INVOICE_ADDED">Invoice Added</option>
              <option value="CONTACT_INFO_CHANGED">Contact Info Changed</option>
              <option value="INTERNAL_NOTE_ADDED">Internal Note Added</option>
              <option value="USER_CREATED">Customer User Created</option>
              <option value="USER_UPDATED">Customer User Amended</option>
            </select>

            {/* Search Box */}
            <div className="admact-search-wrap">
              <Search size={14} className="admact-search-icon" />
              <input
                type="text"
                className="form-input admact-search-input"
                placeholder="Search events, user, keyword..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          {/* Reset Filters */}
          {(selectedCompId !== 'All' || selectedActionType !== 'All' || searchTerm) && (
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setSelectedCompId('All');
                setSelectedActionType('All');
                setSearchTerm('');
                searchParams.delete('companyId');
                searchParams.delete('actionType');
                setSearchParams(searchParams);
              }}
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Main Chronological Timeline Card */}
      <div className="vopro-card admact-timeline-card">
        {loading ? (
          <div className="admact-loading-box">
            <div className="admact-loading-inner">
              <Loader2 size={18} className="spin-icon" color="#6D2CF9" />
              <span>Loading chronological activity history...</span>
            </div>
          </div>
        ) : activities.length === 0 ? (
          <div className="admact-empty-box">
            <History size={36} color="#6D2CF9" className="admact-empty-icon" />
            <h3 className="admact-empty-title">
              No Activity Recorded
            </h3>
            <p className="admact-empty-desc">
              No account activity logs matched your current filter criteria.
            </p>
          </div>
        ) : (
          <div className="admin-activity-timeline">
            {activities.map((act) => {
              const badgeInfo = getActivityBadgeInfo(act.actionType);
              const actorName = act.performedBy?.name || 'VoPro Staff';
              const actorRole = act.performedBy?.role ? ` (${act.performedBy.role})` : '';

              return (
                <div key={act._id} className="admin-timeline-entry">
                  {/* Marker Dot */}
                  <div className={`admin-timeline-marker ${badgeInfo.markerClass}`}>
                    {badgeInfo.icon}
                  </div>

                  {/* Card Content */}
                  <div className="admin-timeline-card">
                    <div className="admin-timeline-header">
                      <div className="admact-entry-badges">
                        {/* Customer Company Account Tag */}
                        {act.company && (
                          <span
                            className="account-tag admact-account-tag"
                            onClick={() => navigate(`/admin/companies/${act.company._id || act.company}`)}
                            title="View Customer Account Page"
                          >
                            <Building2 size={11} className="admact-account-icon" />
                            {act.company.primaryUserName || act.company.companyName || 'Customer Account'} ({act.company.accountNumber || 'VP-CUST'})
                          </span>
                        )}

                        <span className={`admin-timeline-badge ${badgeInfo.badgeClass}`}>
                          {badgeInfo.label}
                        </span>
                      </div>

                      <div className="admin-timeline-date" title="Exact timestamp">
                        <Clock size={12} />
                        <span>{new Date(act.createdAt).toLocaleString()}</span>
                      </div>
                    </div>

                    <div className="admin-timeline-title">
                      {act.title}
                    </div>

                    <div className="admin-timeline-desc">
                      {act.description}
                    </div>

                    {/* Relevant User attribution */}
                    <div className="admin-timeline-actor">
                      <span className="admin-timeline-actor-user">
                        <User size={12} color="#6D2CF9" />
                        <span>Performed by: <strong>{actorName}</strong>{actorRole}</span>
                      </span>

                      {act.metadata?.invoiceId && (
                        <span className="admact-ref-invoice">
                          • Ref: Invoice
                        </span>
                      )}
                      {act.metadata?.fileId && (
                        <span className="admact-ref-file">
                          • Ref: File Scanned
                        </span>
                      )}
                      {!act.visibleToCustomer && (
                        <span className="admact-internal-tag">
                          <Lock size={10} /> Internal Staff Record
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminActivityPage;

import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { X, FileText, Loader2, Eye, Clock, Upload } from 'lucide-react';
import api from '../services/api';
import AdminDocumentUploadModal from './AdminDocumentUploadModal';
import '../styles/Modals.css';
import '../styles/AdminDocumentModals.css';

const categoryClassMap = {
  Agreement: 'adm-cat-agreement',
  SLA: 'adm-cat-sla',
  Amendment: 'adm-cat-amendment',
  Compliance: 'adm-cat-compliance',
  Supporting: 'adm-cat-supporting',
  Other: 'adm-cat-other',
};

const CompanyDocumentsModal = ({ company, companies = [], onClose }) => {
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);

  const fetchDocs = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/documents?companyId=${company._id}`);
      if (res.data.success) setDocs(res.data.documents || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleViewDocument = async (doc) => {
    try {
      const res = await api.get(`/documents/${doc._id}/download`, { responseType: 'blob' });
      const contentType = res.headers?.['content-type'] || '';
      if (contentType.includes('application/json')) {
        const json = JSON.parse(await res.data.text());
        if (json.success && json.presignedUrl) {
          window.open(json.presignedUrl, '_blank', 'noopener,noreferrer');
          return;
        }
        toast.error(json.message || 'Could not open document.');
        return;
      }
      const mimeType = doc.mimeType || contentType || 'application/octet-stream';
      const blob = new Blob([res.data], { type: mimeType });
      const blobUrl = URL.createObjectURL(blob);
      window.open(blobUrl, '_blank', 'noopener,noreferrer');
      setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
    } catch (e) {
      toast.error('Failed to open document.');
    }
  };

  useEffect(() => { fetchDocs(); }, [company._id]);

  return (
    <>
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-content adm-modal-600" onClick={e => e.stopPropagation()}>

          {/* Header */}
          <div className="modal-header">
            <div className="adm-header-title-row">
              <div className="modal-header-icon-box adm-icon-cyan-10">
                <FileText size={18} />
              </div>
              <div>
                <h3 className="adm-header-title-sm-700">Documents</h3>
                <p className="adm-header-subtitle">
                  {(() => { const n = company.primaryUserName || company.companyName || ''; return n ? n.charAt(0).toUpperCase() + n.slice(1) : ''; })()}
                </p>
              </div>
            </div>
            <button className="modal-close-btn" onClick={onClose}><X size={16} /></button>
          </div>

          {/* Body */}
          <div className="modal-body adm-body-scroll-65">
            {loading ? (
              <div className="adm-loading-state">
                <Loader2 size={16} className="spin-icon" color="#0891B2" />
                <span>Loading documents...</span>
              </div>
            ) : docs.length === 0 ? (
              <div className="adm-empty-state">
                <FileText size={32} className="adm-empty-icon" />
                <div className="adm-empty-title">No documents yet</div>
                <button className="btn btn-primary btn-sm" onClick={() => setShowUpload(true)}>
                  <Upload size={13} /><span>Upload Document</span>
                </button>
              </div>
            ) : (
              <div className="adm-docs-list">
                {docs.map(doc => {
                  const catClass = categoryClassMap[doc.category] || 'adm-cat-other';
                  return (
                    <div key={doc._id} className="adm-doc-card">
                      <div className="adm-doc-icon-box">
                        <FileText size={16} />
                      </div>
                      <div className="adm-doc-info">
                        <div className="adm-doc-title">
                          {(() => { const t = doc.title || ''; return t ? t.charAt(0).toUpperCase() + t.slice(1) : ''; })()}
                        </div>
                        <div className="adm-doc-meta-row">
                          <span className={`adm-cat-badge ${catClass}`}>
                            {doc.category}
                          </span>
                          {doc.version && (
                            <span className="adm-doc-version">v{doc.version}</span>
                          )}
                          <span className="adm-doc-date">
                            <Clock size={10} />
                            {new Date(doc.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      {doc.fileUrl && (
                        <button
                          onClick={() => handleViewDocument(doc)}
                          className="adm-doc-view-btn"
                          title="View Document"
                        >
                          <Eye size={13} />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="modal-footer">
            <button className="btn btn-secondary btn-sm" onClick={onClose}>Close</button>
            <button className="btn btn-primary btn-sm" onClick={() => setShowUpload(true)}>
              <Upload size={13} /><span>Upload Document</span>
            </button>
          </div>
        </div>
      </div>

      {/* Upload Modal */}
      {showUpload && (
        <AdminDocumentUploadModal
          companies={companies}
          defaultCompanyId={company._id}
          onClose={() => setShowUpload(false)}
          onSuccess={() => { setShowUpload(false); fetchDocs(); }}
        />
      )}
    </>
  );
};

export default CompanyDocumentsModal;

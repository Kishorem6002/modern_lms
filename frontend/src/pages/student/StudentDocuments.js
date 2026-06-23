import React, { useEffect, useState } from 'react';
import API from '../../api/axios';
import { toast } from 'react-toastify';

const CATEGORY_LABELS = {
  academic: 'Academic Documents',
  personal: 'Personal Documents',
  certificate: 'Certificates',
  identification: 'Identification',
  other: 'Other Documents'
};

const CATEGORY_COLORS = {
  academic: '#2563eb',
  personal: '#7c3aed',
  certificate: '#059669',
  identification: '#d97706',
  other: '#64748b'
};

const DOCUMENT_TYPE_LABELS = {
  '10th-marksheet': '10th Marksheet',
  '12th-marksheet': '12th Marksheet',
  'transfer-certificate': 'Transfer Certificate',
  'conduct-certificate': 'Conduct Certificate',
  'aadhar-card': 'Aadhar Card',
  'pan-card': 'PAN Card',
  'birth-certificate': 'Birth Certificate',
  'caste-certificate': 'Caste Certificate',
  'income-certificate': 'Income Certificate',
  'domicile-certificate': 'Domicile Certificate',
  'passport-photo': 'Passport Photo',
  'signature': 'Signature',
  'other-certificate': 'Other Certificate',
  'other-document': 'Other Document'
};

const StudentDocuments = () => {
  const [documents, setDocuments] = useState([]);
  const [grouped, setGrouped] = useState({});
  const [loading, setLoading] = useState(true);
  const [viewModal, setViewModal] = useState(null);
  const [activeCategory, setActiveCategory] = useState('all');

  const fetchDocuments = async () => {
    try {
      const { data } = await API.get('/student-documents/my-documents');
      setDocuments(data.documents || []);
      setGrouped(data.grouped || {});
    } catch (err) {
      toast.error('Failed to load documents');
    }
    setLoading(false);
  };

  useEffect(() => { fetchDocuments(); }, []);

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const getFileIcon = (fileType) => {
    if (fileType?.includes('pdf')) return '📄';
    if (fileType?.includes('image')) return '🖼️';
    if (fileType?.includes('word') || fileType?.includes('document')) return '📝';
    return '📎';
  };

  const handleView = (doc) => {
    setViewModal(doc);
  };

  const handleDownload = (doc) => {
    const link = document.createElement('a');
    link.href = `http://localhost:5000${doc.fileUrl}`;
    link.download = doc.fileName;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Download started');
  };

  const filteredDocs = activeCategory === 'all' 
    ? documents 
    : documents.filter(d => d.category === activeCategory);

  const stats = {
    total: documents.length,
    verified: documents.filter(d => d.isVerified).length,
    pending: documents.filter(d => !d.isVerified).length,
    academic: grouped.academic?.length || 0,
    certificates: grouped.certificate?.length || 0,
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>My Documents</h1>
          <p>View all your personal and academic documents</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 20 }}>
        {[
          { label: 'Total Documents', value: stats.total, color: '#2563eb', icon: '📁' },
          { label: 'Verified', value: stats.verified, color: '#059669', icon: '✅' },
          { label: 'Pending Verification', value: stats.pending, color: '#d97706', icon: '⏳' },
          { label: 'Academic Docs', value: stats.academic, color: '#7c3aed', icon: '🎓' },
          { label: 'Certificates', value: stats.certificates, color: '#dc2626', icon: '🏆' },
        ].map((stat) => (
          <div key={stat.label} className="card" style={{ padding: 16, borderTop: `3px solid ${stat.color}` }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <span style={{ fontSize: '1.5rem' }}>{stat.icon}</span>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{stat.label}</p>
            </div>
            <p style={{ fontSize: '1.75rem', fontWeight: 700, color: stat.color }}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Category Tabs */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', borderBottom: '1px solid var(--border)', paddingBottom: 8 }}>
          <button
            onClick={() => setActiveCategory('all')}
            style={{
              padding: '8px 16px',
              background: activeCategory === 'all' ? 'var(--accent)' : 'transparent',
              color: activeCategory === 'all' ? '#fff' : 'var(--text-secondary)',
              border: 'none',
              borderRadius: 6,
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            All Documents ({documents.length})
          </button>
          {Object.keys(CATEGORY_LABELS).map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              style={{
                padding: '8px 16px',
                background: activeCategory === cat ? CATEGORY_COLORS[cat] : 'transparent',
                color: activeCategory === cat ? '#fff' : 'var(--text-secondary)',
                border: 'none',
                borderRadius: 6,
                fontWeight: 500,
                cursor: 'pointer',
              }}
            >
              {CATEGORY_LABELS[cat]} ({grouped[cat]?.length || 0})
            </button>
          ))}
        </div>
      </div>

      {/* Documents Grid */}
      {filteredDocs.length === 0 ? (
        <div className="card" style={{ padding: 40, textAlign: 'center' }}>
          <p style={{ fontSize: '3rem', marginBottom: 12 }}>📂</p>
          <p style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: 4 }}>No documents found</p>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Your faculty will upload your documents here
          </p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
          {filteredDocs.map((doc) => (
            <div key={doc._id} className="card" style={{ padding: 16, position: 'relative' }}>
              {/* Verification Badge */}
              {doc.isVerified && (
                <div style={{
                  position: 'absolute',
                  top: 12,
                  right: 12,
                  background: '#059669',
                  color: '#fff',
                  padding: '4px 8px',
                  borderRadius: 4,
                  fontSize: '0.7rem',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4
                }}>
                  ✓ Verified
                </div>
              )}

              {/* File Icon */}
              <div style={{
                fontSize: '3rem',
                textAlign: 'center',
                marginBottom: 12,
                padding: '16px 0',
                background: 'var(--bg)',
                borderRadius: 8
              }}>
                {getFileIcon(doc.fileType)}
              </div>

              {/* Document Info */}
              <div style={{ marginBottom: 12 }}>
                <p style={{ fontWeight: 600, fontSize: '0.9375rem', marginBottom: 4 }}>
                  {doc.documentName}
                </p>
                <p style={{
                  fontSize: '0.75rem',
                  color: '#fff',
                  background: CATEGORY_COLORS[doc.category],
                  padding: '2px 8px',
                  borderRadius: 4,
                  display: 'inline-block',
                  marginBottom: 6
                }}>
                  {DOCUMENT_TYPE_LABELS[doc.documentType] || doc.documentType}
                </p>
                {doc.description && (
                  <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginTop: 4 }}>
                    {doc.description}
                  </p>
                )}
              </div>

              {/* File Details */}
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: 12 }}>
                <p>📦 {formatFileSize(doc.fileSize)}</p>
                <p>📅 {new Date(doc.createdAt).toLocaleDateString()}</p>
                <p>👤 Uploaded by: {doc.uploadedBy?.name}</p>
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  onClick={() => handleView(doc)}
                  className="btn btn-primary btn-sm"
                  style={{ flex: 1, fontSize: '0.8125rem' }}
                >
                  View
                </button>
                <button
                  onClick={() => handleDownload(doc)}
                  className="btn btn-secondary btn-sm"
                  style={{ flex: 1, fontSize: '0.8125rem' }}
                >
                  Download
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* View Modal */}
      {viewModal && (
        <div className="modal-overlay" onClick={() => setViewModal(null)}>
          <div className="modal" style={{ maxWidth: 900, maxHeight: '90vh' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{viewModal.documentName}</h2>
              <button className="modal-close" onClick={() => setViewModal(null)}>×</button>
            </div>

            <div style={{ marginBottom: 16 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div style={{ background: 'var(--bg)', padding: '10px 12px', borderRadius: 6 }}>
                  <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: 2 }}>Document Type</p>
                  <p style={{ fontWeight: 600, fontSize: '0.875rem' }}>
                    {DOCUMENT_TYPE_LABELS[viewModal.documentType] || viewModal.documentType}
                  </p>
                </div>
                <div style={{ background: 'var(--bg)', padding: '10px 12px', borderRadius: 6 }}>
                  <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: 2 }}>Category</p>
                  <p style={{ fontWeight: 600, fontSize: '0.875rem', textTransform: 'capitalize' }}>
                    {viewModal.category}
                  </p>
                </div>
                <div style={{ background: 'var(--bg)', padding: '10px 12px', borderRadius: 6 }}>
                  <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: 2 }}>File Size</p>
                  <p style={{ fontWeight: 600, fontSize: '0.875rem' }}>{formatFileSize(viewModal.fileSize)}</p>
                </div>
                <div style={{ background: 'var(--bg)', padding: '10px 12px', borderRadius: 6 }}>
                  <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: 2 }}>Uploaded Date</p>
                  <p style={{ fontWeight: 600, fontSize: '0.875rem' }}>
                    {new Date(viewModal.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div style={{ background: 'var(--bg)', padding: '10px 12px', borderRadius: 6 }}>
                  <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: 2 }}>Uploaded By</p>
                  <p style={{ fontWeight: 600, fontSize: '0.875rem' }}>{viewModal.uploadedBy?.name}</p>
                </div>
                <div style={{ background: 'var(--bg)', padding: '10px 12px', borderRadius: 6 }}>
                  <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: 2 }}>Verification Status</p>
                  <p style={{ fontWeight: 600, fontSize: '0.875rem', color: viewModal.isVerified ? '#059669' : '#d97706' }}>
                    {viewModal.isVerified ? '✓ Verified' : '⏳ Pending'}
                  </p>
                </div>
              </div>

              {viewModal.description && (
                <div style={{ marginTop: 12, background: 'var(--bg)', padding: '10px 12px', borderRadius: 6 }}>
                  <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: 2 }}>Description</p>
                  <p style={{ fontSize: '0.875rem' }}>{viewModal.description}</p>
                </div>
              )}

              {viewModal.remarks && (
                <div style={{ marginTop: 12, background: '#fef3c7', padding: '10px 12px', borderRadius: 6, border: '1px solid #fde68a' }}>
                  <p style={{ fontSize: '0.7rem', color: '#92400e', marginBottom: 2 }}>Remarks</p>
                  <p style={{ fontSize: '0.875rem', color: '#78350f' }}>{viewModal.remarks}</p>
                </div>
              )}
            </div>

            {/* Document Preview */}
            <div style={{ background: '#f8fafc', padding: 20, borderRadius: 8, textAlign: 'center', minHeight: 400 }}>
              {viewModal.fileType?.includes('image') ? (
                <img
                  src={`http://localhost:5000${viewModal.fileUrl}`}
                  alt={viewModal.documentName}
                  style={{ maxWidth: '100%', maxHeight: 500, borderRadius: 8 }}
                />
              ) : viewModal.fileType?.includes('pdf') ? (
                <iframe
                  src={`http://localhost:5000${viewModal.fileUrl}`}
                  style={{ width: '100%', height: 500, border: 'none', borderRadius: 8 }}
                  title={viewModal.documentName}
                />
              ) : (
                <div style={{ padding: 60 }}>
                  <p style={{ fontSize: '3rem', marginBottom: 12 }}>{getFileIcon(viewModal.fileType)}</p>
                  <p style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: 8 }}>{viewModal.fileName}</p>
                  <p style={{ color: 'var(--text-muted)', marginBottom: 16 }}>Preview not available for this file type</p>
                  <button onClick={() => handleDownload(viewModal)} className="btn btn-primary">
                    Download to View
                  </button>
                </div>
              )}
            </div>

            <div style={{ marginTop: 16, display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button onClick={() => setViewModal(null)} className="btn btn-secondary">Close</button>
              <button onClick={() => handleDownload(viewModal)} className="btn btn-primary">Download</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentDocuments;

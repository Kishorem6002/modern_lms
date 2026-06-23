import React, { useEffect, useState } from 'react';
import API from '../../api/axios';
import { toast } from 'react-toastify';

const DOCUMENT_TYPES = [
  { value: '10th-marksheet', label: '10th Marksheet', category: 'academic' },
  { value: '12th-marksheet', label: '12th Marksheet', category: 'academic' },
  { value: 'transfer-certificate', label: 'Transfer Certificate', category: 'academic' },
  { value: 'conduct-certificate', label: 'Conduct Certificate', category: 'certificate' },
  { value: 'aadhar-card', label: 'Aadhar Card', category: 'identification' },
  { value: 'pan-card', label: 'PAN Card', category: 'identification' },
  { value: 'birth-certificate', label: 'Birth Certificate', category: 'personal' },
  { value: 'caste-certificate', label: 'Caste Certificate', category: 'certificate' },
  { value: 'income-certificate', label: 'Income Certificate', category: 'certificate' },
  { value: 'domicile-certificate', label: 'Domicile Certificate', category: 'certificate' },
  { value: 'passport-photo', label: 'Passport Photo', category: 'personal' },
  { value: 'signature', label: 'Signature', category: 'personal' },
  { value: 'other-certificate', label: 'Other Certificate', category: 'certificate' },
  { value: 'other-document', label: 'Other Document', category: 'other' },
];

const FacultyDocuments = () => {
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploadModal, setUploadModal] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const [uploadForm, setUploadForm] = useState({
    documentType: '',
    documentName: '',
    description: '',
    category: '',
    file: null
  });

  const fetchStudents = async () => {
    try {
      const { data } = await API.get('/faculty/my-students');
      setStudents(data.students || data);
    } catch (err) {
      toast.error('Failed to load students');
    }
  };

  useEffect(() => { fetchStudents(); }, []);

  const fetchDocuments = async (studentId) => {
    setLoading(true);
    try {
      const { data } = await API.get(`/student-documents/student/${studentId}`);
      setDocuments(data);
    } catch (err) {
      toast.error('Failed to load documents');
    }
    setLoading(false);
  };

  const handleStudentSelect = (student) => {
    setSelectedStudent(student);
    fetchDocuments(student._id);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    
    if (!uploadForm.file) {
      toast.error('Please select a file');
      return;
    }

    if (!uploadForm.documentType || !uploadForm.documentName) {
      toast.error('Please fill all required fields');
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('document', uploadForm.file);
      formData.append('documentType', uploadForm.documentType);
      formData.append('documentName', uploadForm.documentName);
      formData.append('description', uploadForm.description);
      formData.append('category', uploadForm.category);

      await API.post(`/student-documents/upload/${selectedStudent._id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      toast.success('Document uploaded successfully');
      setUploadModal(false);
      setUploadForm({ documentType: '', documentName: '', description: '', category: '', file: null });
      fetchDocuments(selectedStudent._id);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to upload document');
    }
    setUploading(false);
  };

  const handleDelete = async (docId) => {
    if (!window.confirm('Are you sure you want to delete this document?')) return;

    try {
      await API.delete(`/student-documents/${docId}`);
      toast.success('Document deleted');
      fetchDocuments(selectedStudent._id);
    } catch (err) {
      toast.error('Failed to delete document');
    }
  };

  const handleVerify = async (docId, isVerified) => {
    try {
      await API.put(`/student-documents/${docId}/verify`, { isVerified });
      toast.success(isVerified ? 'Document verified' : 'Verification removed');
      fetchDocuments(selectedStudent._id);
    } catch (err) {
      toast.error('Failed to update verification');
    }
  };

  const handleDocumentTypeChange = (type) => {
    const docType = DOCUMENT_TYPES.find(d => d.value === type);
    setUploadForm({
      ...uploadForm,
      documentType: type,
      documentName: docType?.label || '',
      category: docType?.category || 'other'
    });
  };

  const filteredStudents = students.filter(s =>
    s.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.registerNumber?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Student Documents</h1>
          <p>Manage student documents and certificates</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '350px 1fr', gap: 20 }}>
        {/* Students List */}
        <div className="card" style={{ height: 'fit-content', maxHeight: '80vh', overflowY: 'auto' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 12 }}>Select Student</h3>
          
          <input
            type="text"
            placeholder="Search students..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ marginBottom: 12, width: '100%' }}
          />

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {filteredStudents.map((student) => (
              <div
                key={student._id}
                onClick={() => handleStudentSelect(student)}
                style={{
                  padding: 12,
                  background: selectedStudent?._id === student._id ? '#eff6ff' : 'var(--bg)',
                  border: selectedStudent?._id === student._id ? '2px solid #2563eb' : '1px solid var(--border)',
                  borderRadius: 6,
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                <p style={{ fontWeight: 600, fontSize: '0.875rem', marginBottom: 2 }}>{student.name}</p>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{student.registerNumber}</p>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                  {student.program} • Sem {student.semester}
                </p>
              </div>
            ))}
            {filteredStudents.length === 0 && (
              <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 20 }}>No students found</p>
            )}
          </div>
        </div>

        {/* Documents Section */}
        <div>
          {!selectedStudent ? (
            <div className="card" style={{ padding: 60, textAlign: 'center' }}>
              <p style={{ fontSize: '3rem', marginBottom: 12 }}>👈</p>
              <p style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: 4 }}>Select a student</p>
              <p style={{ color: 'var(--text-muted)' }}>Choose a student from the list to view and manage their documents</p>
            </div>
          ) : (
            <>
              {/* Student Info & Upload Button */}
              <div className="card" style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: 4 }}>{selectedStudent.name}</h2>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                    {selectedStudent.registerNumber} • {selectedStudent.program} • Semester {selectedStudent.semester}
                  </p>
                </div>
                <button onClick={() => setUploadModal(true)} className="btn btn-primary">
                  + Upload Document
                </button>
              </div>

              {/* Documents List */}
              {loading ? (
                <div className="loading">Loading documents...</div>
              ) : documents.length === 0 ? (
                <div className="card" style={{ padding: 40, textAlign: 'center' }}>
                  <p style={{ fontSize: '3rem', marginBottom: 12 }}>📂</p>
                  <p style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: 4 }}>No documents uploaded</p>
                  <p style={{ color: 'var(--text-muted)', marginBottom: 16 }}>Upload documents for this student</p>
                  <button onClick={() => setUploadModal(true)} className="btn btn-primary">
                    Upload First Document
                  </button>
                </div>
              ) : (
                <div className="card">
                  <div className="table-wrap">
                    <table>
                      <thead>
                        <tr>
                          <th>Document Name</th>
                          <th>Type</th>
                          <th>Category</th>
                          <th>Size</th>
                          <th>Uploaded</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {documents.map((doc) => (
                          <tr key={doc._id}>
                            <td style={{ fontWeight: 500 }}>{doc.documentName}</td>
                            <td style={{ fontSize: '0.8125rem' }}>
                              {DOCUMENT_TYPES.find(d => d.value === doc.documentType)?.label || doc.documentType}
                            </td>
                            <td>
                              <span className="badge" style={{ textTransform: 'capitalize' }}>
                                {doc.category}
                              </span>
                            </td>
                            <td style={{ fontSize: '0.8125rem' }}>{formatFileSize(doc.fileSize)}</td>
                            <td style={{ fontSize: '0.8125rem' }}>
                              {new Date(doc.createdAt).toLocaleDateString()}
                            </td>
                            <td>
                              {doc.isVerified ? (
                                <span className="badge badge-success">✓ Verified</span>
                              ) : (
                                <span className="badge badge-warning">Pending</span>
                              )}
                            </td>
                            <td>
                              <div style={{ display: 'flex', gap: 6 }}>
                                <a
                                  href={`${process.env.REACT_APP_API_URL || 'http://localhost:5000'}${doc.fileUrl}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="btn btn-primary btn-sm"
                                >
                                  View
                                </a>
                                {!doc.isVerified && (
                                  <button
                                    onClick={() => handleVerify(doc._id, true)}
                                    className="btn btn-success btn-sm"
                                  >
                                    Verify
                                  </button>
                                )}
                                {doc.isVerified && (
                                  <button
                                    onClick={() => handleVerify(doc._id, false)}
                                    className="btn btn-secondary btn-sm"
                                  >
                                    Unverify
                                  </button>
                                )}
                                <button
                                  onClick={() => handleDelete(doc._id)}
                                  className="btn btn-danger btn-sm"
                                >
                                  Delete
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Upload Modal */}
      {uploadModal && (
        <div className="modal-overlay" onClick={() => setUploadModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Upload Document for {selectedStudent?.name}</h2>
              <button className="modal-close" onClick={() => setUploadModal(false)}>×</button>
            </div>

            <form onSubmit={handleUpload}>
              <div className="form-group">
                <label>Document Type *</label>
                <select
                  value={uploadForm.documentType}
                  onChange={(e) => handleDocumentTypeChange(e.target.value)}
                  required
                >
                  <option value="">Select document type</option>
                  {DOCUMENT_TYPES.map((type) => (
                    <option key={type.value} value={type.value}>{type.label}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Document Name *</label>
                <input
                  type="text"
                  value={uploadForm.documentName}
                  onChange={(e) => setUploadForm({ ...uploadForm, documentName: e.target.value })}
                  placeholder="e.g., 10th Marksheet - 2020"
                  required
                />
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={uploadForm.description}
                  onChange={(e) => setUploadForm({ ...uploadForm, description: e.target.value })}
                  rows={3}
                  placeholder="Optional description..."
                />
              </div>

              <div className="form-group">
                <label>Select File * (PDF, JPG, PNG, DOCX - Max 5MB)</label>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx"
                  onChange={(e) => setUploadForm({ ...uploadForm, file: e.target.files[0] })}
                  required
                />
                {uploadForm.file && (
                  <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                    Selected: {uploadForm.file.name} ({(uploadForm.file.size / 1024 / 1024).toFixed(2)} MB)
                  </p>
                )}
              </div>

              <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 16 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setUploadModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={uploading}>
                  {uploading ? 'Uploading...' : 'Upload Document'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default FacultyDocuments;

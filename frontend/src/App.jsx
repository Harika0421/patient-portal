import { useState, useEffect } from 'react';
import { api } from './api';

function App() {
  const [documents, setDocuments] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [message, setMessage] = useState({ text: '', type: '' });
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    setLoading(true);
    try {
      const data = await api.getAllDocuments();
      setDocuments(data.documents);
    } catch (error) {
      showMessage('Failed to load documents', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.type !== 'application/pdf') {
        showMessage('Please select a PDF file', 'error');
        e.target.value = '';
        return;
      }
      setSelectedFile(file);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    
    if (!selectedFile) {
      showMessage('Please select a file first', 'error');
      return;
    }

    setUploading(true);
    try {
      await api.uploadDocument(selectedFile);
      showMessage('Document uploaded successfully!', 'success');
      setSelectedFile(null);
      document.getElementById('fileInput').value = '';
      await fetchDocuments();
    } catch (error) {
      showMessage(error.message, 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleDownload = async (id, filename) => {
    try {
      await api.downloadDocument(id, filename);
      showMessage('Document downloaded successfully!', 'success');
    } catch (error) {
      showMessage(error.message, 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this document?')) {
      return;
    }

    try {
      await api.deleteDocument(id);
      showMessage('Document deleted successfully!', 'success');
      await fetchDocuments();
    } catch (error) {
      showMessage(error.message, 'error');
    }
  };

  const showMessage = (text, type) => {
    setMessage({ text, type });
    setTimeout(() => {
      setMessage({ text: '', type: '' });
    }, 5000);
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="container">
      <h1>Patient Portal</h1>
      <p className="subtitle">Upload and manage your medical documents securely</p>

      {message.text && (
        <div className={`message ${message.type}`}>
          {message.text}
        </div>
      )}

      <div className="upload-section">
        <h2 style={{ marginBottom: '20px', color: '#333' }}>Upload Document</h2>
        <form className="upload-form" onSubmit={handleUpload}>
          <div className="file-input-wrapper">
            <input
              id="fileInput"
              type="file"
              accept=".pdf"
              onChange={handleFileSelect}
              disabled={uploading}
            />
          </div>
          <button type="submit" disabled={!selectedFile || uploading}>
            {uploading ? 'Uploading...' : 'Upload Document'}
          </button>
        </form>
      </div>

      <div className="documents-section">
        <h2>My Documents ({documents.length})</h2>

        {loading ? (
          <div className="loading">
            <div className="spinner"></div>
            <p style={{ marginTop: '15px' }}>Loading documents...</p>
          </div>
        ) : documents.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📄</div>
            <h3 style={{ marginBottom: '10px' }}>No documents yet</h3>
            <p>Upload your first medical document to get started</p>
          </div>
        ) : (
          <div className="documents-list">
            {documents.map((doc) => (
              <div key={doc.id} className="document-card">
                <div className="document-info">
                  <div className="document-name">📄 {doc.filename}</div>
                  <div className="document-meta">
                    <span>Size: {formatFileSize(doc.filesize)}</span>
                    <span>Uploaded: {formatDate(doc.created_at)}</span>
                  </div>
                </div>
                <div className="document-actions">
                  <button
                    className="btn-download"
                    onClick={() => handleDownload(doc.id, doc.filename)}
                  >
                    Download
                  </button>
                  <button
                    className="btn-delete"
                    onClick={() => handleDelete(doc.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
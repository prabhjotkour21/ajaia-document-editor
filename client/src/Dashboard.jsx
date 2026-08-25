import { useState, useEffect, useRef } from "react";
import DocumentEditor from "./DocumentEditor";

export default function Dashboard({
  currentUser,
  availableUsers,
  onSwitchUser,
}) {
  const [documents, setDocuments] = useState([]);
  const [sharedDocuments, setSharedDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sharedLoading, setSharedLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const [sharedError, setSharedError] = useState(null);
  const [selectedDocumentId, setSelectedDocumentId] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    fetchDocuments();
    fetchSharedDocuments();
  }, [currentUser._id]);

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(
        `https://ajaia-document-editor.onrender.com/api/documents?ownerId=${currentUser._id}`,
      );

      if (!response.ok) {
        throw new Error(`Error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      if (data.success) {
        setDocuments(data.data || []);
      } else {
        throw new Error(data.message || "Failed to fetch documents");
      }
    } catch (err) {
      console.error("Error fetching documents:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchSharedDocuments = async () => {
    try {
      setSharedLoading(true);
      setSharedError(null);
      const response = await fetch(
        `https://ajaia-document-editor.onrender.com/api/documents/shared?userId=${currentUser._id}`,
      );

      if (!response.ok) {
        throw new Error(`Error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      if (!data.success) {
        throw new Error(data.message || "Failed to fetch shared documents");
      }

      setSharedDocuments(data.data || []);
    } catch (err) {
      console.error("Error fetching shared documents:", err);
      setSharedError(err.message);
    } finally {
      setSharedLoading(false);
    }
  };

  const handleCreateDocument = async () => {
    try {
      setCreating(true);
      setError(null);

      const response = await fetch(
        "https://ajaia-document-editor.onrender.com/api/documents",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title: "Untitled Document",
            content: "",
            ownerId: currentUser._id,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to create document");
      }

      setDocuments((currentDocuments) => [data.data, ...currentDocuments]);
    } catch (err) {
      console.error("Error creating document:", err);
      setError(`Could not create document: ${err.message}`);
    } finally {
      setCreating(false);
    }
  };

  const handleUploadDocument = async (event) => {
    const file = event.target.files[0];
    event.target.value = "";

    if (!file) {
      return;
    }

    const fileName = file.name.toLowerCase();
    if (!fileName.endsWith(".txt") && !fileName.endsWith(".md")) {
      setError("Only .txt and .md files can be uploaded.");
      return;
    }

    try {
      setUploading(true);
      setError(null);

      const formData = new FormData();
      formData.append("file", file);
      formData.append("ownerId", currentUser._id);

      const response = await fetch(
        "https://ajaia-document-editor.onrender.com/api/documents/import",
        {
          method: "POST",
          body: formData,
        },
      );
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to upload document");
      }

      await fetchDocuments();
    } catch (err) {
      console.error("Error uploading document:", err);
      setError(`Could not upload document: ${err.message}`);
    } finally {
      setUploading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return "Today";
    }
    if (date.toDateString() === yesterday.toDateString()) {
      return "Yesterday";
    }

    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: date.getFullYear() !== today.getFullYear() ? "numeric" : undefined,
    });
  };

  if (selectedDocumentId) {
    return (
      <DocumentEditor
        documentId={selectedDocumentId}
        currentUser={currentUser}
        availableUsers={availableUsers}
        onBack={() => setSelectedDocumentId(null)}
      />
    );
  }

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>Document Editor</h1>
        <div className="dashboard-user-info">
          <p className="welcome-message">Welcome, {currentUser.name}</p>
          <button
            className="switch-user-btn"
            type="button"
            onClick={onSwitchUser}
          >
            Switch User
          </button>
        </div>
      </header>

      <div className="dashboard-content">
        <div className="new-document-section">
          <button
            className="new-document-btn"
            onClick={handleCreateDocument}
            disabled={creating}
          >
            {creating ? "Creating..." : "+ New Document"}
          </button>
          <button
            className="upload-document-btn"
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
          >
            {uploading ? "Uploading..." : "Upload .txt / .md"}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".txt,.md"
            onChange={handleUploadDocument}
            hidden
          />
        </div>

        <section className="documents-section">
          <h2>My Documents</h2>

          {loading && (
            <div className="loading-state">
              <p>Loading documents...</p>
            </div>
          )}

          {error && (
            <div className="error-state">
              <p>Error: {error}</p>
              <button className="retry-btn" onClick={fetchDocuments}>
                Retry
              </button>
            </div>
          )}

          {!loading && !error && documents.length === 0 && (
            <div className="empty-state">
              <p>No documents yet.</p>
            </div>
          )}

          {!loading && !error && documents.length > 0 && (
            <div className="documents-list">
              {documents.map((doc) => (
                <div
                  key={doc._id}
                  className="document-item"
                  onClick={() => setSelectedDocumentId(doc._id)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      setSelectedDocumentId(doc._id);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                >
                  <div className="document-icon">📄</div>
                  <div className="document-info">
                    <h3 className="document-title">{doc.title}</h3>
                    <p className="document-updated">
                      Updated: {formatDate(doc.updatedAt)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="documents-section shared-documents-section">
          <h2>Shared With Me</h2>

          {sharedLoading && (
            <div className="loading-state">
              <p>Loading shared documents...</p>
            </div>
          )}

          {sharedError && (
            <div className="error-state">
              <p>Error: {sharedError}</p>
              <button className="retry-btn" onClick={fetchSharedDocuments}>
                Retry
              </button>
            </div>
          )}

          {!sharedLoading && !sharedError && sharedDocuments.length === 0 && (
            <div className="empty-state">
              <p>No shared documents yet.</p>
            </div>
          )}

          {!sharedLoading && !sharedError && sharedDocuments.length > 0 && (
            <div className="documents-list">
              {sharedDocuments.map((doc) => (
                <div
                  key={doc._id}
                  className="document-item"
                  onClick={() => setSelectedDocumentId(doc._id)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      setSelectedDocumentId(doc._id);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                >
                  <div className="document-icon">📄</div>
                  <div className="document-info">
                    <h3 className="document-title">{doc.title}</h3>
                    <p className="document-owner">
                      Owner: {doc.owner?.name || "Unknown"}
                    </p>
                    <p className="document-updated">
                      Updated: {formatDate(doc.updatedAt)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

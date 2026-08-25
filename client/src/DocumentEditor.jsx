import { useEffect, useState } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";

export default function DocumentEditor({
  documentId,
  currentUser,
  availableUsers,
  onBack,
}) {
  const [title, setTitle] = useState("");
  const [sharedUsers, setSharedUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [saveStatus, setSaveStatus] = useState(null);
  const [shareStatus, setShareStatus] = useState(null);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [error, setError] = useState(null);

  const editor = useEditor({
    extensions: [StarterKit, Underline],
    content: "",
    immediatelyRender: false,
  });

  useEffect(() => {
    const fetchDocument = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(
          `https://ajaia-document-editor.onrender.com/api/documents/${documentId}`,
        );
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Failed to fetch document");
        }

        setTitle(data.data.title || "");
        setSharedUsers(data.data.sharedWith || []);
        editor?.commands.setContent(data.data.content || "", false);
      } catch (err) {
        console.error("Error fetching document:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDocument();
  }, [documentId, editor]);

  const handleSave = async () => {
    try {
      setSaving(true);
      setSaveStatus(null);

      const response = await fetch(
        `https://ajaia-document-editor.onrender.com/api/documents/${documentId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title,
            content: editor.getHTML(),
          }),
        },
      );
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to save document");
      }

      setTitle(data.data.title || "");
      editor.commands.setContent(data.data.content || "", false);
      setSaveStatus({ type: "success", message: "Saved successfully" });
    } catch (err) {
      console.error("Error saving document:", err);
      setSaveStatus({ type: "error", message: `Save failed: ${err.message}` });
    } finally {
      setSaving(false);
    }
  };

  const handleShare = async () => {
    if (!selectedUserId) {
      setShareStatus({
        type: "error",
        message: "Select a user to share with.",
      });
      return;
    }

    try {
      setSharing(true);
      setShareStatus(null);

      const response = await fetch(
        `https://ajaia-document-editor.onrender.com/api/documents/${documentId}/share`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ userId: selectedUserId }),
        },
      );
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to share document");
      }

      setSharedUsers(data.data.sharedWith || []);
      setShareStatus({
        type: "success",
        message: "Document shared successfully",
      });
    } catch (err) {
      console.error("Error sharing document:", err);
      setShareStatus({
        type: "error",
        message: `Sharing failed: ${err.message}`,
      });
    } finally {
      setSharing(false);
    }
  };

  const getSharedUserName = (sharedUser) => {
    if (typeof sharedUser === "object") {
      return sharedUser.name || sharedUser.email;
    }

    return (
      availableUsers.find((user) => user._id === sharedUser)?.name || sharedUser
    );
  };

  if (loading) {
    return (
      <main className="editor-view">
        <button className="back-btn" onClick={onBack}>
          Back
        </button>
        <div className="loading-state">
          <p>Loading document...</p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="editor-view">
        <button className="back-btn" onClick={onBack}>
          Back
        </button>
        <div className="error-state">
          <p>Error: {error}</p>
        </div>
      </main>
    );
  }

  return (
    <main className="editor-view">
      <button className="back-btn" onClick={onBack}>
        Back
      </button>
      <article className="document-view">
        <input
          className="document-title-input"
          type="text"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          aria-label="Document title"
        />
        <div className="editor-toolbar" aria-label="Formatting toolbar">
          <button
            type="button"
            className={editor?.isActive("bold") ? "active" : ""}
            onClick={() => editor?.chain().focus().toggleBold().run()}
          >
            Bold
          </button>
          <button
            type="button"
            className={editor?.isActive("italic") ? "active" : ""}
            onClick={() => editor?.chain().focus().toggleItalic().run()}
          >
            Italic
          </button>
          <button
            type="button"
            className={editor?.isActive("underline") ? "active" : ""}
            onClick={() => editor?.chain().focus().toggleUnderline().run()}
          >
            Underline
          </button>
          <button
            type="button"
            className={
              editor?.isActive("heading", { level: 1 }) ? "active" : ""
            }
            onClick={() =>
              editor?.chain().focus().toggleHeading({ level: 1 }).run()
            }
          >
            Heading 1
          </button>
          <button
            type="button"
            className={
              editor?.isActive("heading", { level: 2 }) ? "active" : ""
            }
            onClick={() =>
              editor?.chain().focus().toggleHeading({ level: 2 }).run()
            }
          >
            Heading 2
          </button>
          <button
            type="button"
            className={editor?.isActive("bulletList") ? "active" : ""}
            onClick={() => editor?.chain().focus().toggleBulletList().run()}
          >
            Bullet list
          </button>
          <button
            type="button"
            className={editor?.isActive("orderedList") ? "active" : ""}
            onClick={() => editor?.chain().focus().toggleOrderedList().run()}
          >
            Numbered list
          </button>
        </div>
        <div className="document-content" aria-label="Document content">
          <EditorContent editor={editor} />
        </div>
        <button
          className="save-btn"
          type="button"
          onClick={handleSave}
          disabled={saving}
        >
          {saving ? "Saving..." : "Save"}
        </button>
        {saveStatus && (
          <p className={`save-status ${saveStatus.type}`}>
            {saveStatus.message}
          </p>
        )}
        <section className="share-section">
          <h2>Share Document</h2>
          <div className="share-controls">
            <select
              value={selectedUserId}
              onChange={(event) => setSelectedUserId(event.target.value)}
              disabled={sharing}
              aria-label="Select a user to share with"
            >
              <option value="">Select a user</option>
              {availableUsers
                .filter((user) => user._id !== currentUser._id)
                .map((user) => (
                  <option key={user._id} value={user._id}>
                    {user.name}
                  </option>
                ))}
            </select>
            <button
              className="share-btn"
              type="button"
              onClick={handleShare}
              disabled={sharing}
            >
              {sharing ? "Sharing..." : "Share Document"}
            </button>
          </div>
          {shareStatus && (
            <p className={`share-status ${shareStatus.type}`}>
              {shareStatus.message}
            </p>
          )}
          {sharedUsers.length > 0 && (
            <div className="shared-users">
              <h3>Shared with</h3>
              <ul>
                {sharedUsers.map((user) => (
                  <li key={user._id || user}>{getSharedUserName(user)}</li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </article>
    </main>
  );
}

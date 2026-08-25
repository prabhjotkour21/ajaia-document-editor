import { useEffect, useState } from "react";
import Dashboard from "./Dashboard";
import "./App.css";

function App() {
  // Mocked authentication for the take-home assignment; no real auth is implemented.
  const [users, setUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await fetch(
          "https://ajaia-document-editor.onrender.com/api/users",
        );
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Failed to fetch users");
        }

        const availableUsers = data.data || [];
        setUsers(availableUsers);

        const savedUser = JSON.parse(localStorage.getItem("currentUser"));
        const matchingUser = availableUsers.find(
          (user) => user._id === savedUser?._id,
        );

        if (matchingUser) {
          setCurrentUser(matchingUser);
        }
      } catch (err) {
        console.error("Error fetching users:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  const handleUserSelect = (userId) => {
    const user = users.find((availableUser) => availableUser._id === userId);
    if (!user) {
      return;
    }

    setCurrentUser(user);
    localStorage.setItem("currentUser", JSON.stringify(user));
  };

  const handleSwitchUser = () => {
    setCurrentUser(null);
    localStorage.removeItem("currentUser");
  };

  if (loading) {
    return <div className="user-state">Loading users...</div>;
  }

  if (error) {
    return <div className="user-state user-state-error">Error: {error}</div>;
  }

  if (!currentUser) {
    return (
      <main className="user-selection">
        <div className="user-selection-card">
          <p className="eyebrow">Ajaia workspace</p>
          <h1>Choose your workspace</h1>
          <p>Select a seeded user to continue.</p>
          <div className="user-list">
            {users.map((user) => (
              <button
                key={user._id}
                type="button"
                className="user-option"
                onClick={() => handleUserSelect(user._id)}
              >
                <strong>{user.name}</strong>
                <span>{user.email}</span>
              </button>
            ))}
          </div>
        </div>
      </main>
    );
  }

  return (
    <Dashboard
      currentUser={currentUser}
      availableUsers={users}
      onSwitchUser={handleSwitchUser}
    />
  );
}

export default App;

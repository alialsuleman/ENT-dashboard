// Admins.jsx
import { useEffect, useState } from "react";
import { getAllManagers, addManager, deleteManager } from "../api/api";
import "./admin.css";

export default function Admins() {
  const [managers, setManagers]     = useState([]);
  const [loading, setLoading]       = useState(false);
  const [notification, setNotif]    = useState(null);
  const [firstname, setFirstName]   = useState("");
  const [lastname, setLastName]     = useState("");
  const [email, setEmail]           = useState("");
  const [password, setPassword]     = useState("");

  const isAdmin = localStorage.getItem("role") === "ADMIN";

  useEffect(() => { if (isAdmin) fetchManagers(); }, [isAdmin]);

  const fetchManagers = async () => {
    setLoading(true);
    try {
      const res = await getAllManagers();
      setManagers(res.data.data || []);
    } catch {
      showNotif("Failed to load managers", "error");
    } finally {
      setLoading(false);
    }
  };

  const showNotif = (message, type = "success") => {
    setNotif({ message, type });
    setTimeout(() => setNotif(null), 3000);
  };

  const handleAddManager = async () => {
    if (!firstname || !lastname || !email || !password) {
      showNotif("Please fill all fields", "error"); return;
    }
    try {
      await addManager(firstname, lastname, email, password);
      fetchManagers();
      setFirstName(""); setLastName(""); setEmail(""); setPassword("");
      showNotif("Manager added successfully!", "success");
    } catch {
      showNotif("Failed to add manager", "error");
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete manager ${name}?`)) return;
    try {
      await deleteManager(id);
      fetchManagers();
      showNotif("Manager deleted", "success");
    } catch {
      showNotif("Failed to delete manager", "error");
    }
  };

  if (!isAdmin) return (
    <div className="admin-page">
      <div className="empty-state">
        <div className="gold">⛔</div>
        <p>Access Denied — Only ADMIN can manage managers.</p>
      </div>
    </div>
  );

  return (
    <div className="admin-page">
      {notification && (
        <div className={`notification ${notification.type}`}>
          {notification.type === "success" ? "✓" : "⚠"} {notification.message}
        </div>
      )}

      {/* Add Form */}
      <div className="form-card">
        <h2>Create New Manager</h2>
        <div className="form-grid">
          <input placeholder="First Name"  value={firstname} onChange={(e) => setFirstName(e.target.value)} />
          <input placeholder="Last Name"   value={lastname}  onChange={(e) => setLastName(e.target.value)} />
          <input placeholder="Email"       value={email}     onChange={(e) => setEmail(e.target.value)} />
          <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        <button className="add-btn" onClick={handleAddManager}>+ Add Manager</button>
      </div>

      {/* List */}
      <div className="list-section">
        <h2>Managers List</h2>
        {loading ? (
          <div className="loading">Loading managers...</div>
        ) : managers.length === 0 ? (
          <div className="empty-state"><div className="gold">👑</div><p>No managers found</p></div>
        ) : (
          <div className="cards-container">
            {managers.map((m) => (
              <div key={m.id} className="manager-card">
                <div className="manager-avatar">
                  {m.firstname?.[0]}{m.lastname?.[0]}
                </div>
                <div className="manager-info">
                  <div className="name">{m.firstname} {m.lastname}</div>
                  <div className="email">{m.email}</div>
                  <div className="id">ID: {m.id}</div>
                </div>
                <button className="delete-btn" onClick={() => handleDelete(m.id, `${m.firstname} ${m.lastname}`)}>
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

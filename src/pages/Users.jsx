// Users.jsx
import { useEffect, useState } from "react";
import { getUsers, banUser, unbanUser } from "../api/api";
import "./userStyle.css";

export default function Users() {
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState({});

  const size = 10;

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await getUsers(page, size);
      const data = res.data.data;
      setUsers(data.content);
      setTotalPages(data.totalPages);
      setTotalElements(data.totalElements);
    } catch (err) {
      console.error("Error fetching users:", err);
      alert("Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  const searchUsers = async (keyword) => {
    setLoading(true);
    try {
      const res = await getUsers(0, size, keyword);
      const data = res.data.data;
      setUsers(data.content);
      setTotalPages(data.totalPages);
      setTotalElements(data.totalElements);
      setPage(0);
    } catch (err) {
      console.error("Error searching users:", err);
      alert("Failed to search users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (search.trim() === "") {
      fetchUsers();
    }
  }, [page]);

  useEffect(() => {
    const t = setTimeout(() => {
      if (search.trim() !== "") {
        searchUsers(search);
      } else if (search.trim() === "" && page === 0) {
        fetchUsers();
      }
    }, 400);
    return () => clearTimeout(t);
  }, [search]);

  const toggleBlock = async (userId, currentStatus) => {
    setActionLoading(prev => ({ ...prev, [userId]: true }));
    try {
      if (currentStatus) {
        // المستخدم نشط → نحظره
        await banUser(userId);
        console.log(`User ${userId} banned successfully`);
      } else {
        // المستخدم محظور → نرفع الحظر عنه
        await unbanUser(userId);
        console.log(`User ${userId} unbanned successfully`);
      }

      // تحديث القائمة بعد العملية
      await fetchUsers();

      // تحديث المستخدم المحدد إذا كان هو نفسه
      if (selectedUser?.id === userId) {
        setSelectedUser(prev => ({ ...prev, enabled: !currentStatus }));
      }
    } catch (err) {
      console.error("Error toggling user status:", err);
      const errorMessage = err.response?.data?.message || err.message || "Failed to update user status";
      alert(`Failed to update user status: ${errorMessage}`);
    } finally {
      setActionLoading(prev => ({ ...prev, [userId]: false }));
    }
  };

  return (
    <div className="users-page-modern">
      {/* HEADER */}
      <div className="users-header-modern">
        <div className="header-title">
          <h2>👥 User Management</h2>
          <span className="total-count">Total: {totalElements} users</span>
        </div>
        <div className="search-box">
          <input
            type="text"
            placeholder="🔍 Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* DESKTOP TABLE */}
      <div className="desktop-table">
        <div className="users-table-container">
          {loading ? (
            <div className="loading-state">
              <div className="spinner"></div>
              <p>Loading users...</p>
            </div>
          ) : (
            <>
              <table className="users-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Posts</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr
                      key={user.id}
                      className={selectedUser?.id === user.id ? "selected-row" : ""}
                      onClick={() => setSelectedUser(user)}
                    >
                      <td className="user-cell">
                        <div className="user-avatar-table">
                          {user.imagePath ?
                            <img src={user.imagePath} alt="" /> :
                            <div className="avatar-placeholder-table">
                              {user.firstname?.[0]}{user.lastname?.[0]}
                            </div>
                          }
                        </div>
                        <div className="user-name-table">
                          <div className="name">{user.firstname} {user.lastname}</div>
                          <div className="user-id">ID: {user.id}</div>
                        </div>
                      </td>
                      <td className="email-cell">{user.email}</td>
                      <td>
                        <span className={`role-badge ${user.role?.toLowerCase()}`}>
                          {user.role || "USER"}
                        </span>
                      </td>
                      <td>
                        <span className={`status-badge ${user.enabled ? "active" : "blocked"}`}>
                          {user.enabled ? "🟢 Active" : "🔴 Blocked"}
                        </span>
                      </td>
                      <td>{user.postsCount || 0}</td>
                      <td>
                        <button
                          className={`action-btn ${user.enabled ? "block" : "unblock"}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleBlock(user.id, user.enabled);
                          }}
                          disabled={actionLoading[user.id]}
                        >
                          {actionLoading[user.id] ? "⏳" : (user.enabled ? "Block" : "Unblock")}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {totalPages > 0 && (
                <div className="pagination-modern">
                  <button onClick={() => setPage(0)} disabled={page === 0}>⏮ First</button>
                  <button onClick={() => setPage(page - 1)} disabled={page === 0}>◀ Prev</button>
                  <span className="page-info">{page + 1} / {totalPages}</span>
                  <button onClick={() => setPage(page + 1)} disabled={page === totalPages - 1}>Next ▶</button>
                  <button onClick={() => setPage(totalPages - 1)} disabled={page === totalPages - 1}>Last ⏭</button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* MOBILE CARDS */}
      <div className="mobile-cards">
        {loading ? (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Loading users...</p>
          </div>
        ) : (
          <>
            <div className="cards-grid">
              {users.map((user) => (
                <div key={user.id} className="user-card" onClick={() => setSelectedUser(user)}>
                  <div className="card-header">
                    <div className="user-avatar-card">
                      {user.imagePath ?
                        <img src={user.imagePath} alt="" /> :
                        <div className="avatar-placeholder-card">
                          {user.firstname?.[0]}{user.lastname?.[0]}
                        </div>
                      }
                    </div>
                    <div className="card-user-info">
                      <div className="card-name">{user.firstname} {user.lastname}</div>
                      <div className="card-email">{user.email}</div>
                      <div className="card-id">ID: {user.id}</div>
                    </div>
                  </div>
                  <div className="card-body">
                    <div className="card-badges">
                      <span className={`role-badge ${user.role?.toLowerCase()}`}>
                        {user.role || "USER"}
                      </span>
                      <span className={`status-badge ${user.enabled ? "active" : "blocked"}`}>
                        {user.enabled ? "Active" : "Blocked"}
                      </span>
                    </div>
                    <div className="card-stats">
                      <div className="card-stat">
                        <span className="stat-value">{user.postsCount || 0}</span>
                        <span className="stat-label">Posts</span>
                      </div>
                      <div className="card-stat">
                        <span className="stat-value">{user.followersCount || 0}</span>
                        <span className="stat-label">Followers</span>
                      </div>
                      <div className="card-stat">
                        <span className="stat-value">{user.followingCount || 0}</span>
                        <span className="stat-label">Following</span>
                      </div>
                    </div>
                    <button
                      className={`card-action-btn ${user.enabled ? "block" : "unblock"}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleBlock(user.id, user.enabled);
                      }}
                      disabled={actionLoading[user.id]}
                    >
                      {actionLoading[user.id] ? "⏳" : (user.enabled ? "🔒 Block User" : "🔓 Unblock User")}
                    </button>
                  </div>
                </div>
              ))}
            </div>
            {totalPages > 0 && (
              <div className="pagination-mobile">
                <button onClick={() => setPage(page - 1)} disabled={page === 0}>◀ Prev</button>
                <span className="page-info">{page + 1} / {totalPages}</span>
                <button onClick={() => setPage(page + 1)} disabled={page === totalPages - 1}>Next ▶</button>
              </div>
            )}
          </>
        )}
      </div>

      {/* USER DETAILS SIDEBAR */}
      {selectedUser && (
        <div className="user-details-sidebar">
          <div className="sidebar-header">
            <h3>📋 User Details</h3>
            <button className="close-btn" onClick={() => setSelectedUser(null)}>✖</button>
          </div>
          <div className="sidebar-content">
            <div className="detail-avatar">
              {selectedUser.imagePath ?
                <img src={selectedUser.imagePath} alt="" /> :
                <div className="detail-avatar-placeholder">
                  {selectedUser.firstname?.[0]}{selectedUser.lastname?.[0]}
                </div>
              }
            </div>
            <h4>{selectedUser.firstname} {selectedUser.lastname}</h4>
            <p className="detail-email">{selectedUser.email}</p>
            <div className="detail-stats">
              <div className="stat">
                <span className="stat-value">{selectedUser.postsCount || 0}</span>
                <span className="stat-label">Posts</span>
              </div>
              <div className="stat">
                <span className="stat-value">{selectedUser.followersCount || 0}</span>
                <span className="stat-label">Followers</span>
              </div>
              <div className="stat">
                <span className="stat-value">{selectedUser.followingCount || 0}</span>
                <span className="stat-label">Following</span>
              </div>
            </div>
            <div className="detail-info">
              <div className="info-row">
                <span className="info-label">Role:</span>
                <span className="info-value">{selectedUser.role}</span>
              </div>
              <div className="info-row">
                <span className="info-label">Status:</span>
                <span className={`info-value ${selectedUser.enabled ? "active" : "blocked"}`}>
                  {selectedUser.enabled ? "Active" : "Blocked"}
                </span>
              </div>
              <div className="info-row">
                <span className="info-label">User ID:</span>
                <span className="info-value">{selectedUser.id}</span>
              </div>
              {selectedUser.bio && (
                <div className="info-row">
                  <span className="info-label">Bio:</span>
                  <span className="info-value bio">{selectedUser.bio}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
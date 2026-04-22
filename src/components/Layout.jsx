// Layout.jsx
import { useNavigate } from "react-router-dom";
import Sidebar from "./Sidebar";
import "./Layout.css";
const PAGE_META = {
  "/dashboard/users": { icon: "👥", title: "Users Management" },
  "/dashboard/admins": { icon: "👑", title: "Admins Management" },
  "/dashboard/posts": { icon: "📝", title: "Posts Management" },
  "/dashboard/ads": { icon: "📢", title: "Advertisements Management" }, // أضف هذا
};

export default function Layout({ children }) {
  const navigate = useNavigate();

  const userFirstname = localStorage.getItem("userFirstname") || "Admin";
  const userLastname = localStorage.getItem("userLastname") || "";
  const userRole = localStorage.getItem("role") || "Administrator";

  const initials = `${userFirstname?.[0] ?? ""}${userLastname?.[0] ?? ""}` || "AD";

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  const getPageMeta = () => {
    const path = window.location.pathname;
    for (const key of Object.keys(PAGE_META)) {
      if (path.includes(key)) return PAGE_META[key];
    }
    return { icon: "🏠", title: "Dashboard" };
  };

  const { icon, title } = getPageMeta();

  return (
    <div className="layout">
      <Sidebar
        userFirstname={userFirstname}
        userLastname={userLastname}
        userRole={userRole}
      />

      <div className="layout-main">
        {/* Sticky Header */}
        <header className="layout-header">
          <h1>
            <span className="header-title-icon">{icon}</span>
            {title}
          </h1>

          <div className="header-user">
            <div className="header-status">
              <span className="status-dot" />
              Online
            </div>

            <div className="avatar">{initials}</div>
            <span className="name">{userFirstname} {userLastname}</span>

            <button className="logout-btn" onClick={handleLogout}>
              ↩ Logout
            </button>
          </div>
        </header>

        {/* Page Content */}
        <div className="layout-content">{children}</div>
      </div>
    </div>
  );
}

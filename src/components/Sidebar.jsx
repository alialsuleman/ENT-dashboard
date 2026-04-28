// Sidebar.jsx
import "./sidebar.css";
import { NavLink } from "react-router-dom";

/* ── SVG Icons ── */
const IconUsers = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);

const IconShield = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    <path d="m9 12 2 2 4-4" />
  </svg>
);

const IconGrid = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="7" height="7" rx="1" />
    <rect x="14" y="3" width="7" height="7" rx="1" />
    <rect x="3" y="14" width="7" height="7" rx="1" />
    <rect x="14" y="14" width="7" height="7" rx="1" />
  </svg>
);

const IconCode = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="16 18 22 12 16 6" />
    <polyline points="8 6 2 12 8 18" />
  </svg>
);

const IconBolt = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
  </svg>
);
const IconAd = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 2a10 10 0 0 1 10 10c0 5.5-4.5 10-10 10S2 17.5 2 12 6.5 2 12 2z" />
    <path d="M8 12h8" />
    <path d="M12 8v8" />
    <path d="M15 15l-3-3-3 3" />
    <path d="M9 9l3 3 3-3" />
  </svg>
);


const NAV_ITEMS = [
  { to: "/dashboard/users", Icon: IconUsers, label: "Users" },
  { to: "/dashboard/admins", Icon: IconShield, label: "Admins" },
  { to: "/dashboard/posts", Icon: IconGrid, label: "Posts" },
  { to: "/dashboard/ads", Icon: IconAd, label: "Ads" }, // أضف هذا
  { to: "/dashboard/code", Icon: IconCode, label: "Code Examples" },
];

export default function Sidebar({ userFirstname = "", userLastname = "", userRole = "" }) {
  const initials = `${userFirstname?.[0] ?? ""}${userLastname?.[0] ?? ""}` || "AD";

  return (
    <div className="sidebar">
      {/* Logo */}
      <div className="logo">
        <div className="logo-icon"><IconBolt /></div>
        <span className="logo-text">NEXUS</span>
      </div>

      {/* Navigation */}
      <nav>
        {NAV_ITEMS.map(({ to, Icon, label }) => (
          <NavLink key={to} to={to}>
            <span className="icon"><Icon /></span>
            <span className="text">{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Footer User Badge */}
      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="sidebar-avatar">{initials}</div>
          <div className="sidebar-user-info">
            <div className="user-name">{userFirstname} {userLastname}</div>
            <div className="user-role">{userRole || "Administrator"}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

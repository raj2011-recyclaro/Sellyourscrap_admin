import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  BarChart2, LogOut, Menu, Package, ShieldCheck, Store, Users, X,
} from 'lucide-react';

const NAV = [
  { to: '/dashboard', icon: BarChart2, label: 'Dashboard' },
  { to: '/pickups', icon: Package, label: 'Pickups' },
  { to: '/buyers', icon: Store, label: 'Dealers' },
  { to: '/users', icon: Users, label: 'Users' },
];

export default function Layout({ session, onLogout, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="layout">
      {/* Sidebar */}
      <aside className={`sidebar${sidebarOpen ? ' open' : ''}`}>
        <div className="sidebar-header">
          <div className="brand">
            <ShieldCheck size={20} />
            <span>SYS Admin</span>
          </div>
          <button className="icon-btn sidebar-close" onClick={() => setSidebarOpen(false)}>
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav">
          {NAV.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="admin-badge">
            <ShieldCheck size={14} />
            <span>{session?.user?.fullName || session?.user?.phone || 'Admin'}</span>
          </div>
          <button className="logout-btn" onClick={onLogout}>
            <LogOut size={16} />
            Sign out
          </button>
        </div>
      </aside>

      {sidebarOpen && <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />}

      {/* Main */}
      <div className="main-wrap">
        <header className="topbar">
          <button className="icon-btn menu-btn" onClick={() => setSidebarOpen(true)}>
            <Menu size={20} />
          </button>
          <span className="topbar-title">SellYourScrap — Admin Panel</span>
          <button className="topbar-logout" onClick={onLogout}>
            <LogOut size={16} />
          </button>
        </header>

        <main className="page-content">
          {children}
        </main>
      </div>
    </div>
  );
}

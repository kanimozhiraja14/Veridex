import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, UserPlus, FolderKanban, Network, FileSpreadsheet, History, Settings, ShieldAlert } from 'lucide-react';

export default function Sidebar() {
  const navItems = [
    { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { label: 'New Verification', path: '/new-case', icon: UserPlus, highlight: true },
    { label: 'Cases', path: '/cases', icon: FolderKanban },
    { label: 'Identity Graph', path: '/identity-graph', icon: Network },
    { label: 'Reports', path: '/cases', icon: FileSpreadsheet },
    { label: 'Audit Trail', path: '/audit', icon: History },
    { label: 'Settings', path: '/settings', icon: Settings },
  ];

  return (
    <aside style={{
      width: '240px',
      backgroundColor: '#090f1d',
      borderRight: '1px solid #1e293b',
      height: 'calc(100vh - 68px)',
      position: 'sticky',
      top: '68px',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      padding: '20px 14px'
    }}>
      <nav style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <div style={{ fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#64748b', padding: '0 12px 8px', fontWeight: 700 }}>
          Border Control Menu
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.label}
              to={item.path}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '10px 14px',
                borderRadius: '8px',
                textDecoration: 'none',
                fontSize: '0.88rem',
                fontWeight: isActive ? 600 : 500,
                color: isActive ? '#60a5fa' : '#94a3b8',
                backgroundColor: isActive ? 'rgba(59, 130, 246, 0.12)' : 'transparent',
                border: isActive ? '1px solid rgba(59, 130, 246, 0.3)' : '1px solid transparent',
                transition: 'all 0.15s ease-in-out'
              })}
            >
              <Icon size={18} />
              <span>{item.label}</span>
              {item.highlight && (
                <span style={{
                  marginLeft: 'auto',
                  backgroundColor: '#2563eb',
                  color: 'white',
                  fontSize: '0.62rem',
                  padding: '2px 6px',
                  borderRadius: '10px',
                  fontWeight: 700
                }}>
                  DEMO
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* System Status Mini Widget */}
      <div style={{
        backgroundColor: '#0f172a',
        border: '1px solid #1e293b',
        borderRadius: '10px',
        padding: '12px',
        display: 'flex',
        flexDirection: 'column',
        gap: '6px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: '0.72rem', color: '#94a3b8', fontWeight: 600 }}>BOOTH STATUS</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.7rem', color: '#34d399', fontWeight: 700 }}>
            <span style={{ width: '7px', height: '7px', borderRadius: '50%', backgroundColor: '#10b981', display: 'inline-block' }} />
            READY
          </span>
        </div>
        <div style={{ fontSize: '0.7rem', color: '#64748b' }}>
          No cloud/API dependency. Pure local biometric & forensic processing.
        </div>
      </div>
    </aside>
  );
}

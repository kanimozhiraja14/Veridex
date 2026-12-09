import React, { useState } from 'react';
import { Shield, Play, LogOut, CheckCircle2, AlertTriangle, UserCheck, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Navbar({ onStartBoothDemo }) {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('veridex_user') || '{"full_name": "Chief Officer Elena Rostova", "badge_number": "VX-8842"}');
  const [demoMenuOpen, setDemoMenuOpen] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem('veridex_token');
    localStorage.removeItem('veridex_user');
    navigate('/login');
  };

  return (
    <header style={{
      height: '68px',
      backgroundColor: '#0c1322',
      borderBottom: '1px solid #1e293b',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 24px',
      position: 'sticky',
      top: 0,
      zIndex: 50
    }}>
      {/* Brand */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px', cursor: 'pointer' }} onClick={() => navigate('/dashboard')}>
        <div style={{
          width: '38px',
          height: '38px',
          borderRadius: '8px',
          background: 'linear-gradient(135deg, #1d4ed8, #3b82f6)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 0 15px rgba(59, 130, 246, 0.4)'
        }}>
          <Shield size={22} color="white" />
        </div>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '1.25rem', fontWeight: 800, letterSpacing: '0.05em', color: '#f8fafc' }}>VERIDEX</span>
            <span style={{ fontSize: '0.65rem', background: '#1e3a8a', color: '#93c5fd', padding: '2px 6px', borderRadius: '4px', fontWeight: 700 }}>BOOTH OS</span>
          </div>
          <p style={{ fontSize: '0.72rem', color: '#94a3b8', margin: 0 }}>AI-Powered Forensic Identity Screening & Risk Intelligence</p>
        </div>
      </div>

      {/* Center Booth Demo Launch Controls */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <button
          onClick={() => onStartBoothDemo ? onStartBoothDemo('verified') : navigate('/new-case?mode=verified&autorun=true')}
          className="vx-button-emerald"
          style={{ padding: '8px 14px', fontSize: '0.85rem' }}
          title="Run complete 15-step demonstration for Verified Case A"
        >
          <CheckCircle2 size={16} />
          <span>BOOTH DEMO: VERIFIED</span>
        </button>

        <button
          onClick={() => onStartBoothDemo ? onStartBoothDemo('suspicious') : navigate('/new-case?mode=suspicious&autorun=true')}
          className="vx-button-amber"
          style={{ padding: '8px 14px', fontSize: '0.85rem' }}
          title="Run complete 15-step demonstration for Suspicious Case B"
        >
          <AlertTriangle size={16} />
          <span>BOOTH DEMO: SUSPICIOUS</span>
        </button>
      </div>

      {/* Officer Profile & Logout */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            backgroundColor: '#1e293b',
            border: '2px solid #3b82f6',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#60a5fa',
            fontWeight: 700,
            fontSize: '0.85rem'
          }}>
            ER
          </div>
          <div style={{ textAlign: 'left' }}>
            <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#f1f5f9' }}>{user.full_name}</div>
            <div style={{ fontSize: '0.7rem', color: '#64748b' }}>Badge: <span style={{ color: '#38bdf8' }}>{user.badge_number || 'VX-8842'}</span></div>
          </div>
        </div>

        <button
          onClick={handleLogout}
          style={{
            background: 'transparent',
            border: '1px solid #334155',
            color: '#94a3b8',
            borderRadius: '6px',
            padding: '7px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
          title="Sign Out"
        >
          <LogOut size={16} />
        </button>
      </div>
    </header>
  );
}

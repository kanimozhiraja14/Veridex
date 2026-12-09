import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Key, User, Lock, AlertCircle, ArrowRight, CheckCircle2 } from 'lucide-react';
import api from '../api';

export default function Login() {
  const [username, setUsername] = useState('demo_officer');
  const [password, setPassword] = useState('demo123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await api.post('/api/auth/login', { username, password });
      localStorage.setItem('veridex_token', res.data.access_token);
      localStorage.setItem('veridex_user', JSON.stringify(res.data.user));
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.detail || 'Authentication failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemoFill = () => {
    setUsername('demo_officer');
    setPassword('demo123');
    setError('');
  };

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#070b14',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Background glow effects */}
      <div style={{
        position: 'absolute',
        width: '500px',
        height: '500px',
        background: 'radial-gradient(circle, rgba(37,99,235,0.15) 0%, rgba(0,0,0,0) 70%)',
        top: '10%',
        left: '20%',
        filter: 'blur(50px)',
        pointerEvents: 'none'
      }} />

      <div className="vx-card" style={{
        width: '100%',
        maxWidth: '440px',
        padding: '36px',
        position: 'relative',
        zIndex: 10,
        backgroundColor: '#0d1527',
        border: '1px solid #1e2e4f'
      }}>
        {/* Brand Header */}
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <div style={{
            width: '54px',
            height: '54px',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, #1d4ed8, #3b82f6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 16px',
            boxShadow: '0 0 25px rgba(59, 130, 246, 0.4)'
          }}>
            <Shield size={32} color="white" />
          </div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, letterSpacing: '0.05em', color: '#f8fafc', marginBottom: '6px' }}>
            VERIDEX
          </h1>
          <p style={{ fontSize: '0.8rem', color: '#94a3b8', lineHeight: '1.4' }}>
            AI-Powered Forensic Identity Screening & Risk Intelligence Platform
          </p>
          <div style={{ marginTop: '10px' }}>
            <span style={{ fontSize: '0.68rem', backgroundColor: '#1e3a8a', color: '#bfdbfe', padding: '3px 10px', borderRadius: '20px', fontWeight: 700 }}>
              IMMIGRATION & BORDER CONTROL ACCESS PORTAL
            </span>
          </div>
        </div>

        {error && (
          <div style={{
            backgroundColor: 'rgba(239, 68, 68, 0.12)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            borderRadius: '8px',
            padding: '12px',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            color: '#f87171',
            fontSize: '0.82rem'
          }}>
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>
              OFFICER USERNAME
            </label>
            <div style={{ position: 'relative' }}>
              <User size={16} style={{ position: 'absolute', left: '12px', top: '13px', color: '#64748b' }} />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                style={{
                  width: '100%',
                  backgroundColor: '#080d1a',
                  border: '1px solid #1e293b',
                  borderRadius: '8px',
                  padding: '10px 12px 10px 38px',
                  color: '#f8fafc',
                  fontSize: '0.9rem',
                  outline: 'none',
                  fontFamily: 'inherit'
                }}
                placeholder="demo_officer"
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>
              ACCESS CREDENTIAL / PASSWORD
            </label>
            <div style={{ position: 'relative' }}>
              <Lock size={16} style={{ position: 'absolute', left: '12px', top: '13px', color: '#64748b' }} />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={{
                  width: '100%',
                  backgroundColor: '#080d1a',
                  border: '1px solid #1e293b',
                  borderRadius: '8px',
                  padding: '10px 12px 10px 38px',
                  color: '#f8fafc',
                  fontSize: '0.9rem',
                  outline: 'none',
                  fontFamily: 'inherit'
                }}
                placeholder="••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="vx-button-primary"
            style={{ width: '100%', marginTop: '6px', padding: '12px' }}
          >
            {loading ? 'AUTHENTICATING...' : (
              <>
                <span>ENTER OFFICER DASHBOARD</span>
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>

        {/* Quick autofill for live judges */}
        <div style={{
          marginTop: '24px',
          paddingTop: '18px',
          borderTop: '1px solid #1e293b',
          textAlign: 'center'
        }}>
          <p style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: '10px' }}>
            DEMO OFFICER CREDENTIALS:
          </p>
          <button
            type="button"
            onClick={handleQuickDemoFill}
            style={{
              background: '#131d33',
              border: '1px dashed #334155',
              color: '#38bdf8',
              borderRadius: '6px',
              padding: '6px 12px',
              fontSize: '0.75rem',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontWeight: 600
            }}
          >
            <CheckCircle2 size={14} />
            <span>Use: demo_officer / demo123</span>
          </button>
        </div>
      </div>
    </div>
  );
}

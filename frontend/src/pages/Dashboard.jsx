import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Users, CheckCircle, AlertTriangle, Clock, ArrowRight, ShieldCheck, 
  FileSearch, UserX, Scan, Eye, Activity, ShieldAlert, Cpu
} from 'lucide-react';
import api from '../api';

export default function Dashboard() {
  const navigate = useNavigate();
  const [metrics, setMetrics] = useState({
    active_cases: 1,
    completed: 0,
    flagged: 1,
    pending_review: 0,
    total: 2
  });
  const [recentCases, setRecentCases] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [metricsRes, casesRes] = await Promise.all([
        api.get('/api/cases/metrics'),
        api.get('/api/cases')
      ]);
      setMetrics(metricsRes.data);
      setRecentCases(casesRes.data);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const getRiskBadge = (riskStr, level) => {
    if (level === 'LOW' || parseInt(riskStr) < 40) {
      return <span className="badge-verified"><CheckCircle size={12} /> {riskStr || '12/100 (LOW)'}</span>;
    }
    if (level === 'MEDIUM' || parseInt(riskStr) < 70) {
      return <span className="badge-warning"><AlertTriangle size={12} /> {riskStr || '68/100 (MED)'}</span>;
    }
    return <span className="badge-suspicious"><ShieldAlert size={12} /> {riskStr || '85/100 (HIGH)'}</span>;
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Completed':
        return <span style={{ color: '#34d399', fontWeight: 600, fontSize: '0.8rem' }}>✓ Completed</span>;
      case 'Flagged':
        return <span style={{ color: '#fb7185', fontWeight: 600, fontSize: '0.8rem' }}>⚠ Flagged</span>;
      case 'Pending Review':
        return <span style={{ color: '#fbbf24', fontWeight: 600, fontSize: '0.8rem' }}>● Review</span>;
      default:
        return <span style={{ color: '#60a5fa', fontWeight: 600, fontSize: '0.8rem' }}>● Active</span>;
    }
  };

  return (
    <div style={{ padding: '28px 32px', display: 'flex', flexDirection: 'column', gap: '28px' }}>
      {/* Top Banner */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '16px',
        borderBottom: '1px solid #1e293b',
        paddingBottom: '20px'
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#f8fafc', letterSpacing: '-0.02em' }}>
              Officer Screening Station
            </h1>
            <span style={{ fontSize: '0.75rem', backgroundColor: 'rgba(16,185,129,0.15)', color: '#34d399', padding: '3px 10px', borderRadius: '12px', fontWeight: 700, border: '1px solid rgba(16,185,129,0.3)' }}>
              BOOTH ACTIVE
            </span>
          </div>
          <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: '4px' }}>
            Real-time biometric document forensics, MRZ verification, and explainable risk intelligence.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            onClick={() => navigate('/new-case')}
            className="vx-button-primary"
            style={{ padding: '12px 20px', fontSize: '0.95rem' }}
          >
            <Scan size={18} />
            <span>START NEW VERIFICATION</span>
          </button>
        </div>
      </div>

      {/* Metrics Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '18px'
      }}>
        {/* Active Cases */}
        <div className="vx-card" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{
            width: '46px',
            height: '46px',
            borderRadius: '10px',
            backgroundColor: 'rgba(59, 130, 246, 0.15)',
            border: '1px solid rgba(59, 130, 246, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#60a5fa'
          }}>
            <Users size={24} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase' }}>Active Cases</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#f8fafc' }}>{metrics.active_cases}</div>
          </div>
        </div>

        {/* Completed */}
        <div className="vx-card" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{
            width: '46px',
            height: '46px',
            borderRadius: '10px',
            backgroundColor: 'rgba(16, 185, 129, 0.15)',
            border: '1px solid rgba(16, 185, 129, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#34d399'
          }}>
            <CheckCircle size={24} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase' }}>Completed</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#f8fafc' }}>{metrics.completed}</div>
          </div>
        </div>

        {/* Flagged */}
        <div className="vx-card" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{
            width: '46px',
            height: '46px',
            borderRadius: '10px',
            backgroundColor: 'rgba(244, 63, 94, 0.15)',
            border: '1px solid rgba(244, 63, 94, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fb7185'
          }}>
            <UserX size={24} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase' }}>Flagged</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#f8fafc' }}>{metrics.flagged}</div>
          </div>
        </div>

        {/* Pending Review */}
        <div className="vx-card" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{
            width: '46px',
            height: '46px',
            borderRadius: '10px',
            backgroundColor: 'rgba(245, 158, 11, 0.15)',
            border: '1px solid rgba(245, 158, 11, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fbbf24'
          }}>
            <Clock size={24} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase' }}>Pending Review</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#f8fafc' }}>{metrics.pending_review}</div>
          </div>
        </div>
      </div>

      {/* Booth Quick Demo Callout Panel for Live Judges */}
      <div style={{
        background: 'linear-gradient(135deg, #0e1c36, #121929)',
        border: '1px solid #1e3a8a',
        borderRadius: '14px',
        padding: '24px',
        position: 'relative'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
          <Cpu size={20} color="#60a5fa" />
          <h2 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#f8fafc' }}>
            Live Judge Booth Demonstrations
          </h2>
          <span className="badge-demo">1-Click Live Test</span>
        </div>
        <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: '18px', maxWidth: '850px' }}>
          Execute the end-to-end 15-step identity screening workflow on synthetic test subjects with full OpenCV forensics, MRZ validation, biometric cross-check, and deterministic risk intelligence.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px' }}>
          {/* Case 1 Verified */}
          <div style={{
            backgroundColor: '#0c1424',
            border: '1px solid #1e293b',
            borderRadius: '10px',
            padding: '16px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: '12px'
          }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ fontSize: '0.88rem', fontWeight: 700, color: '#34d399' }}>MODE 1: VERIFIED CASE</span>
                <span className="badge-verified">LOW RISK</span>
              </div>
              <div style={{ fontSize: '0.95rem', fontWeight: 600, color: '#f1f5f9' }}>Demo Person A (Alexander M. Vance)</div>
              <div style={{ fontSize: '0.78rem', color: '#94a3b8', marginTop: '4px' }}>
                Passport, Visa & ID consistent. Uniform ELA compression. Biometric face match (96.8%).
              </div>
            </div>
            <button
              onClick={() => navigate('/new-case?mode=verified&autorun=true')}
              className="vx-button-emerald"
              style={{ width: '100%', fontSize: '0.85rem', padding: '10px' }}
            >
              <span>RUN VERIFIED CASE DEMO</span>
              <ArrowRight size={16} />
            </button>
          </div>

          {/* Case 2 Suspicious */}
          <div style={{
            backgroundColor: '#0c1424',
            border: '1px solid #1e293b',
            borderRadius: '10px',
            padding: '16px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: '12px'
          }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ fontSize: '0.88rem', fontWeight: 700, color: '#fbbf24' }}>MODE 2: SUSPICIOUS CASE</span>
                <span className="badge-warning">MEDIUM RISK</span>
              </div>
              <div style={{ fontSize: '0.95rem', fontWeight: 600, color: '#f1f5f9' }}>Demo Person B (Viktor K. Petrov)</div>
              <div style={{ fontSize: '0.78rem', color: '#94a3b8', marginTop: '4px' }}>
                DOB mismatch (Passport 2007 vs ID 2008). Photo compression delta. Biometric review required.
              </div>
            </div>
            <button
              onClick={() => navigate('/new-case?mode=suspicious&autorun=true')}
              className="vx-button-amber"
              style={{ width: '100%', fontSize: '0.85rem', padding: '10px' }}
            >
              <span>RUN SUSPICIOUS CASE DEMO</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Recent Cases Table */}
      <div className="vx-card" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
          <div>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#f8fafc' }}>Recent Verification Cases</h2>
            <p style={{ fontSize: '0.78rem', color: '#94a3b8' }}>Real-time audit log of screened travellers and border inspection outcomes</p>
          </div>
          <button
            onClick={() => navigate('/cases')}
            className="vx-button-secondary"
            style={{ fontSize: '0.8rem', padding: '6px 14px' }}
          >
            <span>View All Cases</span>
            <ArrowRight size={14} />
          </button>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #1e293b', color: '#64748b', fontSize: '0.75rem', textTransform: 'uppercase' }}>
                <th style={{ padding: '12px 14px' }}>Case ID</th>
                <th style={{ padding: '12px 14px' }}>Traveller</th>
                <th style={{ padding: '12px 14px' }}>Document</th>
                <th style={{ padding: '12px 14px' }}>Risk Assessment</th>
                <th style={{ padding: '12px 14px' }}>Status</th>
                <th style={{ padding: '12px 14px' }}>Time</th>
                <th style={{ padding: '12px 14px', textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {recentCases.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ padding: '30px', textAlign: 'center', color: '#64748b' }}>
                    No recent verification cases in database. Click "START NEW VERIFICATION" to begin.
                  </td>
                </tr>
              ) : (
                recentCases.map((c) => (
                  <tr
                    key={c.id}
                    style={{
                      borderBottom: '1px solid #141f36',
                      transition: 'background-color 0.15s'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#101a30'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    <td style={{ padding: '14px', fontFamily: 'var(--font-mono)', fontWeight: 600, color: '#60a5fa' }}>
                      {c.case_number}
                    </td>
                    <td style={{ padding: '14px', fontWeight: 600, color: '#f1f5f9' }}>
                      {c.traveller}
                    </td>
                    <td style={{ padding: '14px', fontFamily: 'var(--font-mono)', color: '#94a3b8' }}>
                      {c.document}
                    </td>
                    <td style={{ padding: '14px' }}>
                      {getRiskBadge(c.risk, c.risk_level)}
                    </td>
                    <td style={{ padding: '14px' }}>
                      {getStatusBadge(c.status)}
                    </td>
                    <td style={{ padding: '14px', color: '#64748b', fontSize: '0.78rem' }}>
                      {c.time}
                    </td>
                    <td style={{ padding: '14px', textAlign: 'right' }}>
                      <button
                        onClick={() => navigate(`/cases?id=${c.id}`)}
                        className="vx-button-secondary"
                        style={{ padding: '5px 10px', fontSize: '0.75rem' }}
                      >
                        <Eye size={12} />
                        <span>Inspect</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

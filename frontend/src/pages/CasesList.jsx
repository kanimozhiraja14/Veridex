import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Filter, FolderKanban, Eye, ArrowRight, ShieldCheck, AlertTriangle, ShieldAlert } from 'lucide-react';
import api from '../api';

export default function CasesList() {
  const navigate = useNavigate();
  const [cases, setCases] = useState([]);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCases();
  }, []);

  const fetchCases = async () => {
    try {
      setLoading(true);
      const res = await api.get('/api/cases');
      setCases(res.data);
    } catch (err) {
      console.error('Failed to fetch cases:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredCases = cases.filter(c => {
    const matchesSearch = c.traveller?.toLowerCase().includes(search.toLowerCase()) || 
                          c.case_number?.toLowerCase().includes(search.toLowerCase()) ||
                          c.document?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = filterStatus === 'ALL' || c.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  return (
    <div style={{ padding: '28px 32px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#f8fafc' }}>
            Case Dossier Registry
          </h1>
          <p style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
            Historical border screening records, biometric logs, and adjudication verdicts.
          </p>
        </div>

        <button onClick={() => navigate('/new-case')} className="vx-button-primary">
          <span>START NEW VERIFICATION</span>
          <ArrowRight size={16} />
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="vx-card" style={{ padding: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: '1', minWidth: '260px', position: 'relative' }}>
          <Search size={16} style={{ position: 'absolute', left: '12px', color: '#64748b' }} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Traveller name, Case ID, or Passport number..."
            style={{
              width: '100%',
              backgroundColor: '#090f1d',
              border: '1px solid #1e293b',
              borderRadius: '8px',
              padding: '10px 12px 10px 38px',
              color: '#f8fafc',
              fontSize: '0.85rem',
              outline: 'none',
              fontFamily: 'inherit'
            }}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {['ALL', 'Active', 'Completed', 'Flagged', 'Pending Review'].map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              style={{
                backgroundColor: filterStatus === status ? '#2563eb' : '#0f172a',
                color: filterStatus === status ? 'white' : '#94a3b8',
                border: '1px solid #1e293b',
                padding: '6px 12px',
                borderRadius: '6px',
                fontSize: '0.78rem',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Cases Registry Table */}
      <div className="vx-card" style={{ padding: '20px' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #1e293b', color: '#64748b', fontSize: '0.75rem', textTransform: 'uppercase' }}>
                <th style={{ padding: '12px 16px' }}>Case Number</th>
                <th style={{ padding: '12px 16px' }}>Traveller Name</th>
                <th style={{ padding: '12px 16px' }}>Document No.</th>
                <th style={{ padding: '12px 16px' }}>Mode</th>
                <th style={{ padding: '12px 16px' }}>Risk Assessment</th>
                <th style={{ padding: '12px 16px' }}>Adjudication Status</th>
                <th style={{ padding: '12px 16px' }}>Time</th>
                <th style={{ padding: '12px 16px', textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredCases.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ padding: '30px', textAlign: 'center', color: '#64748b' }}>
                    No matching cases found.
                  </td>
                </tr>
              ) : (
                filteredCases.map((c) => (
                  <tr key={c.id} style={{ borderBottom: '1px solid #141f36' }}>
                    <td style={{ padding: '14px 16px', fontFamily: 'var(--font-mono)', fontWeight: 600, color: '#60a5fa' }}>
                      {c.case_number}
                    </td>
                    <td style={{ padding: '14px 16px', fontWeight: 600, color: '#f8fafc' }}>
                      {c.traveller}
                    </td>
                    <td style={{ padding: '14px 16px', fontFamily: 'var(--font-mono)', color: '#94a3b8' }}>
                      {c.document}
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <span className="badge-demo">
                        {c.demo_mode || 'custom'}
                      </span>
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <span className={c.risk_level === 'LOW' ? 'badge-verified' : 'badge-warning'}>
                        {c.risk}
                      </span>
                    </td>
                    <td style={{ padding: '14px 16px', fontWeight: 600, color: c.status === 'Completed' ? '#34d399' : c.status === 'Flagged' ? '#fb7185' : '#fbbf24' }}>
                      {c.status}
                    </td>
                    <td style={{ padding: '14px 16px', color: '#64748b', fontSize: '0.78rem' }}>
                      {c.time}
                    </td>
                    <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                      <button
                        onClick={() => navigate(`/new-case?mode=${c.demo_mode || 'verified'}&autorun=true`)}
                        className="vx-button-secondary"
                        style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                      >
                        <Eye size={12} />
                        <span>Re-Verify</span>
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

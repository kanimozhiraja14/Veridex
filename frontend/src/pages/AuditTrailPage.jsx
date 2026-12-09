import React, { useState, useEffect } from 'react';
import { History, Search, Shield, RefreshCw, FileText, CheckCircle2, AlertTriangle } from 'lucide-react';
import api from '../api';

export default function AuditTrailPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchAuditLogs();
  }, []);

  const fetchAuditLogs = async () => {
    try {
      setLoading(true);
      const res = await api.get('/api/audit');
      setLogs(res.data);
    } catch (err) {
      console.error('Failed to load audit logs:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredLogs = logs.filter(l => 
    l.action?.toLowerCase().includes(search.toLowerCase()) ||
    l.officer?.toLowerCase().includes(search.toLowerCase()) ||
    l.result?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ padding: '28px 32px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#f8fafc' }}>
              Cryptographic Audit Trail
            </h1>
            <span style={{ fontSize: '0.72rem', backgroundColor: '#1e3a8a', color: '#93c5fd', padding: '3px 8px', borderRadius: '4px', fontWeight: 700 }}>
              IMMUTABLE LEDGER
            </span>
          </div>
          <p style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
            Chronological audit log recording every case creation, document OCR, ELA forensic scan, biometric match, and officer verdict.
          </p>
        </div>

        <button onClick={fetchAuditLogs} className="vx-button-secondary">
          <RefreshCw size={14} />
          <span>Refresh Audit Stream</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="vx-card" style={{ padding: '14px 18px', display: 'flex', alignItems: 'center', gap: '12px' }}>
        <Search size={16} color="#64748b" />
        <input 
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search audit trail by Action (e.g. OCR, FORENSICS, DECISION), Officer, or Result..."
          style={{
            width: '100%',
            backgroundColor: 'transparent',
            border: 'none',
            color: '#f8fafc',
            fontSize: '0.88rem',
            outline: 'none',
            fontFamily: 'inherit'
          }}
        />
      </div>

      {/* Log Table */}
      <div className="vx-card" style={{ padding: '20px' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #1e293b', color: '#64748b', fontSize: '0.75rem', textTransform: 'uppercase' }}>
                <th style={{ padding: '12px 14px' }}>Index</th>
                <th style={{ padding: '12px 14px' }}>Timestamp (UTC)</th>
                <th style={{ padding: '12px 14px' }}>Officer</th>
                <th style={{ padding: '12px 14px' }}>Action Triggered</th>
                <th style={{ padding: '12px 14px' }}>Inspection Result</th>
                <th style={{ padding: '12px 14px' }}>Telemetry Details</th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ padding: '30px', textAlign: 'center', color: '#64748b' }}>
                    No audit records match the current filter.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log, i) => (
                  <tr key={log.id || i} style={{ borderBottom: '1px solid #141f36' }}>
                    <td style={{ padding: '12px 14px', color: '#64748b', fontFamily: 'var(--font-mono)' }}>
                      #{i + 1}
                    </td>
                    <td style={{ padding: '12px 14px', fontFamily: 'var(--font-mono)', color: '#94a3b8', fontSize: '0.8rem' }}>
                      {log.timestamp}
                    </td>
                    <td style={{ padding: '12px 14px', fontWeight: 600, color: '#f8fafc' }}>
                      {log.officer}
                    </td>
                    <td style={{ padding: '12px 14px' }}>
                      <span style={{
                        backgroundColor: '#131e36',
                        border: '1px solid #24355a',
                        color: '#60a5fa',
                        padding: '3px 8px',
                        borderRadius: '4px',
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        fontFamily: 'var(--font-mono)'
                      }}>
                        {log.action}
                      </span>
                    </td>
                    <td style={{ padding: '12px 14px', fontWeight: 700 }}>
                      <span style={{
                        color: log.result?.includes('PASS') || log.result?.includes('CLEAR') || log.result?.includes('SUCCESS') || log.result === 'APPROVE' 
                          ? '#34d399' 
                          : '#fbbf24'
                      }}>
                        {log.result}
                      </span>
                    </td>
                    <td style={{ padding: '12px 14px', color: '#94a3b8', fontSize: '0.78rem' }}>
                      {log.details ? JSON.stringify(log.details).slice(0, 70) + (JSON.stringify(log.details).length > 70 ? '...' : '') : 'N/A'}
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

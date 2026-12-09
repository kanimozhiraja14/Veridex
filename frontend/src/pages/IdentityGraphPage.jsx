import React, { useState } from 'react';
import { Network, ShieldCheck, AlertTriangle, Layers, Info, CheckCircle2 } from 'lucide-react';

export default function IdentityGraphPage() {
  const [selectedCase, setSelectedCase] = useState('verified'); // 'verified' or 'suspicious'
  const [selectedNode, setSelectedNode] = useState(null);

  const isSuspicious = selectedCase === 'suspicious';

  const nodeDetails = {
    person: {
      title: isSuspicious ? 'VIKTOR KONSTANTIN PETROV' : 'ALEXANDER MARCUS VANCE',
      type: 'PERSON NODE',
      attributes: [
        { label: 'Citizen Identifier', value: isSuspicious ? 'CIT-ELB-9981' : 'CIT-GBR-1204' },
        { label: 'Birth Date (Claimed)', value: isSuspicious ? '14 MAY 2007' : '12 AUG 1991' },
        { label: 'Issuing State', value: isSuspicious ? 'Republic of Elbonia' : 'United Kingdom' },
        { label: 'Screening State', value: isSuspicious ? 'SECONDARY INSPECTION' : 'VERIFIED PASSAGE' },
      ]
    },
    passport: {
      title: isSuspicious ? 'Passport: 774192834' : 'Passport: 982736412',
      type: 'CREDENTIAL NODE (PASSPORT)',
      attributes: [
        { label: 'ICAO Standard', value: 'TD3 Standard Booklet' },
        { label: 'MRZ Checksum', value: 'VALID ✓' },
        { label: 'Expiration', value: isSuspicious ? '28 FEB 2032' : '09 JAN 2030' },
        { label: 'Optical Substrate', value: 'Security UV & Guilloche Intact' },
      ]
    },
    id: {
      title: isSuspicious ? 'National ID: ELB-44102-9 (FLAGGED)' : 'National ID: GBR-99210-4',
      type: 'CREDENTIAL NODE (NATIONAL ID)',
      attributes: [
        { label: 'Registered DOB', value: isSuspicious ? '14 MAY 2008 (CONFLICT WITH PASSPORT)' : '12 AUG 1991 (CONSISTENT)' },
        { label: 'Discrepancy Severity', value: isSuspicious ? 'CRITICAL - 1 YEAR DELTA' : 'NONE' },
        { label: 'Holder', value: isSuspicious ? 'Viktor Konstantin Petrov' : 'Alexander Marcus Vance' },
      ]
    },
    face: {
      title: 'Biometric Face Isolation',
      type: 'BIOMETRIC NODE',
      attributes: [
        { label: 'Matching Confidence', value: isSuspicious ? '58.4% (Below 75% Threshold)' : '96.8% (Biometric Match)' },
        { label: 'Liveness Check', value: isSuspicious ? 'UNVERIFIED (Angle divergence)' : 'REAL (Hardware 3D verified)' },
        { label: 'Landmark Vector Points', value: '68 Coordinates Isolated' },
      ]
    },
    forensics: {
      title: isSuspicious ? 'Forensic Heatmap: ANOMALY' : 'Forensic Heatmap: CLEAR',
      type: 'EVIDENCE NODE',
      attributes: [
        { label: 'ELA Compression Delta', value: isSuspicious ? '1.84x (Localized Resaving Detected)' : '1.08x (Uniform Baseline)' },
        { label: 'Photo Border Splice', value: isSuspicious ? 'FLAGGED: Boundary Gradient Step' : 'CLEAR: Continuous Substrate' },
      ]
    }
  };

  return (
    <div style={{ padding: '28px 32px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#f8fafc' }}>
              Identity Graph Intelligence
            </h1>
            <span style={{ fontSize: '0.72rem', backgroundColor: '#1e3a8a', color: '#93c5fd', padding: '3px 8px', borderRadius: '4px', fontWeight: 700 }}>
              NEO4J SCHEMA COMPATIBLE
            </span>
          </div>
          <p style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
            Entity relationships connecting Person, Passport, Visa, ID, Live Biometrics, and Forensic Evidence.
          </p>
        </div>

        {/* Case Toggle */}
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={() => { setSelectedCase('verified'); setSelectedNode(null); }}
            style={{
              backgroundColor: selectedCase === 'verified' ? '#059669' : '#1e293b',
              color: 'white',
              border: selectedCase === 'verified' ? '1px solid #10b981' : '1px solid #334155',
              padding: '8px 16px',
              borderRadius: '6px',
              fontSize: '0.82rem',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <CheckCircle2 size={16} />
            <span>Mode 1: Verified Graph (Vance)</span>
          </button>

          <button
            onClick={() => { setSelectedCase('suspicious'); setSelectedNode(null); }}
            style={{
              backgroundColor: selectedCase === 'suspicious' ? '#d97706' : '#1e293b',
              color: 'white',
              border: selectedCase === 'suspicious' ? '1px solid #f59e0b' : '1px solid #334155',
              padding: '8px 16px',
              borderRadius: '6px',
              fontSize: '0.82rem',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <AlertTriangle size={16} />
            <span>Mode 2: Suspicious Graph (Petrov)</span>
          </button>
        </div>
      </div>

      {/* Main Graph Canvas and Inspector */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.8fr 1fr', gap: '24px' }}>
        {/* Interactive SVG Canvas */}
        <div className="vx-card" style={{ height: '520px', position: 'relative', overflow: 'hidden', backgroundColor: '#070b16' }}>
          <div style={{ position: 'absolute', top: '16px', left: '16px', zIndex: 10 }}>
            <span style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 600 }}>
              CLICK ANY NODE TO INSPECT PROPERTIES
            </span>
          </div>

          <svg width="100%" height="100%" viewBox="0 0 700 520">
            <defs>
              <pattern id="graph-grid" width="30" height="30" patternUnits="userSpaceOnUse">
                <path d="M 30 0 L 0 0 0 30" fill="none" stroke="#0e172a" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#graph-grid)" />

            {/* Connecting Edges */}
            <line x1="350" y1="260" x2="160" y2="130" stroke="#3b82f6" strokeWidth="2" strokeDasharray="4" />
            <text x="240" y="185" fill="#60a5fa" fontSize="11" fontFamily="sans-serif">OWNS</text>

            <line x1="350" y1="260" x2="540" y2="130" stroke="#3b82f6" strokeWidth="2" strokeDasharray="4" />
            <text x="440" y="185" fill="#60a5fa" fontSize="11" fontFamily="sans-serif">OWNS</text>

            <line x1="350" y1="260" x2="160" y2="390" stroke={isSuspicious ? '#f59e0b' : '#3b82f6'} strokeWidth={isSuspicious ? 3 : 2} />
            <text x="240" y="340" fill={isSuspicious ? '#f59e0b' : '#60a5fa'} fontSize="11" fontFamily="sans-serif">OWNS</text>

            <line x1="350" y1="260" x2="540" y2="390" stroke="#8b5cf6" strokeWidth="2" />
            <text x="440" y="340" fill="#a78bfa" fontSize="11" fontFamily="sans-serif">HAS FACE</text>

            <line x1="350" y1="260" x2="350" y2="60" stroke={isSuspicious ? '#ef4444' : '#10b981'} strokeWidth="2" />
            <text x="360" y="140" fill={isSuspicious ? '#ef4444' : '#34d399'} fontSize="11" fontFamily="sans-serif">ASSOCIATED WITH</text>

            {/* Anomaly alert edge for suspicious mode */}
            {isSuspicious && (
              <>
                <line x1="160" y1="390" x2="60" y2="440" stroke="#dc2626" strokeWidth="3" />
                <circle cx="60" cy="440" r="26" fill="#7f1d1d" stroke="#ef4444" strokeWidth="2" style={{ cursor: 'pointer' }} onClick={() => setSelectedNode('id')} />
                <text x="60" y="444" fill="#fee2e2" fontSize="9" fontWeight="bold" textAnchor="middle">ALERT</text>
              </>
            )}

            {/* CENTER PERSON NODE */}
            <g style={{ cursor: 'pointer' }} onClick={() => setSelectedNode('person')}>
              <circle cx="350" cy="260" r="48" fill="#1e3a8a" stroke={selectedNode === 'person' ? '#93c5fd' : '#3b82f6'} strokeWidth="4" />
              <text x="350" y="256" fill="#ffffff" fontSize="12" fontWeight="bold" textAnchor="middle">
                {isSuspicious ? 'PETROV, V.' : 'VANCE, A.'}
              </text>
              <text x="350" y="274" fill="#93c5fd" fontSize="10" textAnchor="middle">PERSON</text>
            </g>

            {/* PASSPORT NODE */}
            <g style={{ cursor: 'pointer' }} onClick={() => setSelectedNode('passport')}>
              <circle cx="160" cy="130" r="38" fill="#064e3b" stroke={selectedNode === 'passport' ? '#6ee7b7' : '#10b981'} strokeWidth="3" />
              <text x="160" y="126" fill="#ffffff" fontSize="11" fontWeight="bold" textAnchor="middle">PASSPORT</text>
              <text x="160" y="142" fill="#6ee7b7" fontSize="9" textAnchor="middle">
                {isSuspicious ? '774192834' : '982736412'}
              </text>
            </g>

            {/* VISA NODE */}
            <g style={{ cursor: 'pointer' }}>
              <circle cx="540" cy="130" r="38" fill="#164e63" stroke="#06b6d4" strokeWidth="3" />
              <text x="540" y="126" fill="#ffffff" fontSize="11" fontWeight="bold" textAnchor="middle">ENTRY VISA</text>
              <text x="540" y="142" fill="#67e8f9" fontSize="9" textAnchor="middle">ETA MULTI</text>
            </g>

            {/* ID CARD NODE */}
            <g style={{ cursor: 'pointer' }} onClick={() => setSelectedNode('id')}>
              <circle 
                cx="160" 
                cy="390" 
                r="38" 
                fill={isSuspicious ? '#78350f' : '#064e3b'} 
                stroke={selectedNode === 'id' ? '#fef08a' : isSuspicious ? '#f59e0b' : '#10b981'} 
                strokeWidth="3" 
              />
              <text x="160" y="386" fill="#ffffff" fontSize="11" fontWeight="bold" textAnchor="middle">NATIONAL ID</text>
              <text x="160" y="402" fill={isSuspicious ? '#fde68a' : '#6ee7b7'} fontSize="9" textAnchor="middle">
                {isSuspicious ? 'DOB CONFLICT' : 'GBR-99210-4'}
              </text>
            </g>

            {/* FACE BIOMETRIC NODE */}
            <g style={{ cursor: 'pointer' }} onClick={() => setSelectedNode('face')}>
              <circle cx="540" cy="390" r="38" fill="#4c1d95" stroke={selectedNode === 'face' ? '#ddd6fe' : '#8b5cf6'} strokeWidth="3" />
              <text x="540" y="386" fill="#ffffff" fontSize="11" fontWeight="bold" textAnchor="middle">LIVE FACE</text>
              <text x="540" y="402" fill="#c4b5fd" fontSize="9" textAnchor="middle">
                {isSuspicious ? '58.4% (REVIEW)' : '96.8% (MATCH)'}
              </text>
            </g>

            {/* FORENSIC EVIDENCE NODE */}
            <g style={{ cursor: 'pointer' }} onClick={() => setSelectedNode('forensics')}>
              <circle 
                cx="350" 
                cy="60" 
                r="34" 
                fill={isSuspicious ? '#7f1d1d' : '#064e3b'} 
                stroke={selectedNode === 'forensics' ? '#fca5a5' : isSuspicious ? '#ef4444' : '#22c55e'} 
                strokeWidth="3" 
              />
              <text x="350" y="56" fill="#ffffff" fontSize="10" fontWeight="bold" textAnchor="middle">FORENSIC</text>
              <text x="350" y="70" fill={isSuspicious ? '#fca5a5' : '#86efac'} fontSize="8" textAnchor="middle">
                {isSuspicious ? 'TAMPER DELTA' : 'CLEAR'}
              </text>
            </g>
          </svg>
        </div>

        {/* Node Properties Inspector */}
        <div className="vx-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Info size={18} color="#60a5fa" />
            <h2 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#f8fafc' }}>Entity Node Inspector</h2>
          </div>

          {selectedNode && nodeDetails[selectedNode] ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ borderBottom: '1px solid #1e293b', paddingBottom: '10px' }}>
                <span className="badge-demo">{nodeDetails[selectedNode].type}</span>
                <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#f8fafc', marginTop: '6px' }}>
                  {nodeDetails[selectedNode].title}
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {nodeDetails[selectedNode].attributes.map((attr, idx) => (
                  <div key={idx} style={{ backgroundColor: '#090f1d', border: '1px solid #142036', borderRadius: '6px', padding: '8px 12px' }}>
                    <div style={{ fontSize: '0.7rem', color: '#64748b' }}>{attr.label}</div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#e2e8f0', marginTop: '2px' }}>
                      {attr.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '60px 20px', color: '#64748b' }}>
              <Network size={36} style={{ margin: '0 auto 12px', opacity: 0.4 }} />
              <p style={{ fontSize: '0.85rem' }}>Click any node in the graph (Person, Passport, ID, Face, Forensics) to view attributes and checksum links.</p>
            </div>
          )}

          <div style={{ marginTop: 'auto', borderTop: '1px solid #1e293b', paddingTop: '14px' }}>
            <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>GRAPH DATABASE STATUS</div>
            <div style={{ fontSize: '0.8rem', color: '#34d399', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px', marginTop: '4px' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#10b981' }} />
              Neo4j Schema Live / Fallback In-Memory Engine
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

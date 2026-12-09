import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { 
  Scan, Camera, FileCheck, ShieldAlert, CheckCircle2, AlertTriangle, 
  HelpCircle, Eye, ArrowRight, Play, Pause, RotateCcw, Upload, Sparkles, 
  FileText, ShieldCheck, Check, X, Info, UserCheck, AlertOctagon, Layers
} from 'lucide-react';
import api from '../api';

export default function NewVerification() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const queryMode = searchParams.get('mode') || 'verified';
  const autoRunParam = searchParams.get('autorun') === 'true';

  // Demo selection
  const [selectedMode, setSelectedMode] = useState(queryMode); // 'verified' or 'suspicious' or 'custom'
  const [activeStep, setActiveStep] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isAutoRunning, setIsAutoRunning] = useState(autoRunParam);
  const [processingStatusText, setProcessingStatusText] = useState('');

  // Workflow state data
  const [currentCase, setCurrentCase] = useState(null);
  const [passportDoc, setPassportDoc] = useState(null);
  const [ocrData, setOcrData] = useState(null);
  const [validationData, setValidationData] = useState(null);
  const [forensicData, setForensicData] = useState(null);
  const [faceData, setFaceData] = useState(null);
  const [crossCheckData, setCrossCheckData] = useState(null);
  const [graphData, setGraphData] = useState(null);
  const [riskData, setRiskData] = useState(null);
  const [decisionData, setDecisionData] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);
  
  // Evidence modal state
  const [showEvidenceModal, setShowEvidenceModal] = useState(false);
  const [officerComments, setOfficerComments] = useState('');

  // Webcam state
  const videoRef = useRef(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  const [capturedFaceUrl, setCapturedFaceUrl] = useState(null);

  // Initialize Case
  const initCaseWorkflow = async (mode = selectedMode) => {
    setIsProcessing(true);
    setProcessingStatusText('Initializing Verification Case...');
    try {
      const isSuspicious = (mode === 'suspicious');
      const travellerName = isSuspicious ? 'VIKTOR KONSTANTIN PETROV' : 'ALEXANDER MARCUS VANCE';
      const nat = isSuspicious ? 'ELB' : 'GBR';
      const passNo = isSuspicious ? '774192834' : '982736412';

      const res = await api.post('/api/cases', {
        traveller_name: travellerName,
        nationality: nat,
        passport_number: passNo,
        demo_mode: mode
      });
      setCurrentCase(res.data);
      setActiveStep(1);
    } catch (err) {
      console.error('Case init failed:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  useEffect(() => {
    initCaseWorkflow(selectedMode);
    startWebcam();
    return () => {
      stopWebcam();
    };
  }, [selectedMode]);

  // Webcam handler
  const startWebcam = async () => {
    try {
      setCameraError(null);
      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setCameraActive(true);
      }
    } catch (err) {
      console.warn('Webcam unavailable or permission denied; synthetic biometric feed enabled:', err);
      setCameraActive(false);
      setCameraError('Webcam offline / permission denied. System automatically using Synthetic Biometric Camera Feed.');
    }
  };

  const stopWebcam = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = videoRef.current.srcObject.getTracks();
      tracks.forEach(track => track.stop());
    }
  };

  const captureLivePhoto = () => {
    if (cameraActive && videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = 640;
      canvas.height = 480;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg');
      setCapturedFaceUrl(dataUrl);
      return dataUrl;
    } else {
      // Use fallback preset photo
      const fallbackUrl = selectedMode === 'suspicious' 
        ? '/demo_assets/case2_live_face.jpg' 
        : '/demo_assets/case1_live_face.jpg';
      setCapturedFaceUrl(fallbackUrl);
      return fallbackUrl;
    }
  };

  // STEP EXECUTION ENGINE
  const executeStep = async (stepNum) => {
    if (!currentCase) return;
    setIsProcessing(true);

    try {
      const isSuspicious = selectedMode === 'suspicious';
      const presetPrefix = isSuspicious ? 'case2' : 'case1';

      if (stepNum === 1) {
        // Step 1: Upload Documents
        setProcessingStatusText('Ingesting Passport, Visa, ID and initializing Biometrics...');
        const passRes = await api.post('/api/documents/upload', new URLSearchParams({
          case_id: currentCase.id,
          doc_type: 'Passport',
          use_preset: `${presetPrefix}_passport`
        }), { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } });
        setPassportDoc(passRes.data);

        // Upload Visa & ID in background
        await api.post('/api/documents/upload', new URLSearchParams({
          case_id: currentCase.id,
          doc_type: 'Visa',
          use_preset: `${presetPrefix}_visa`
        }), { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } });

        await api.post('/api/documents/upload', new URLSearchParams({
          case_id: currentCase.id,
          doc_type: 'ID',
          use_preset: `${presetPrefix}_id`
        }), { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } });

        captureLivePhoto();
        setActiveStep(2);
      } 
      else if (stepNum === 2) {
        // Step 2: OCR & MRZ
        setProcessingStatusText('Running OpenCV Preprocessing, MRZ Detection and Field Parsing...');
        const docId = passportDoc?.id;
        const res = await api.post(`/api/documents/${docId}/ocr`);
        setOcrData(res.data);
        setActiveStep(3);
      }
      else if (stepNum === 3) {
        // Step 3: Document Validation
        setProcessingStatusText('Validating Checksums, Dates, Expiry, and Format Rules...');
        const docId = passportDoc?.id;
        const res = await api.post(`/api/documents/${docId}/validate`);
        setValidationData(res.data);
        setActiveStep(4);
      }
      else if (stepNum === 4) {
        // Step 4: Forensic Analysis
        setProcessingStatusText('Executing Error Level Analysis (ELA) and Photo Tamper Checks...');
        const docId = passportDoc?.id;
        const res = await api.post(`/api/documents/${docId}/forensics`);
        setForensicData(res.data);
        setActiveStep(5);
      }
      else if (stepNum === 5) {
        // Step 5: Live Face Capture Confirmation
        setProcessingStatusText('Isolating facial bounding box and biometric landmarks...');
        captureLivePhoto();
        setActiveStep(6);
      }
      else if (stepNum === 6) {
        // Step 6: Face Verification
        setProcessingStatusText('Comparing Live Face with Document Reference Photo...');
        const liveSnapshot = capturedFaceUrl || captureLivePhoto();
        const body = new URLSearchParams({
          case_id: currentCase.id,
          use_preset: `${presetPrefix}_live_face`
        });
        if (liveSnapshot && liveSnapshot.startsWith('data:')) {
          body.append('live_image_base64', liveSnapshot);
        }
        const res = await api.post('/api/face/verify', body, {
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
        });
        setFaceData(res.data);
        setActiveStep(7);
      }
      else if (stepNum === 7) {
        // Step 7: Cross Document Check
        setProcessingStatusText('Cross-referencing Passport, Visa, and National ID Card...');
        const res = await api.post('/api/verification/cross-check', { case_id: currentCase.id });
        setCrossCheckData(res.data);
        setActiveStep(8);
      }
      else if (stepNum === 8) {
        // Step 8: Identity Graph
        setProcessingStatusText('Synthesizing Person, Document, Biometric, and Evidence Relationships...');
        const res = await api.get(`/api/identity/${currentCase.id}/graph`);
        setGraphData(res.data);
        setActiveStep(9);
      }
      else if (stepNum === 9) {
        // Step 9: Explainable Risk Intelligence
        setProcessingStatusText('Computing Deterministic Risk Intelligence and Evidence Breakdown...');
        const res = await api.post('/api/risk/analyze', { case_id: currentCase.id });
        setRiskData(res.data);
        setActiveStep(10);
      }
      else if (stepNum === 10) {
        // Step 10: Ready for Officer Decision
        setProcessingStatusText('Evidence dossier assembled. Awaiting officer decision.');
        setActiveStep(10);
      }
    } catch (err) {
      console.error(`Error in step ${stepNum}:`, err);
    } finally {
      setIsProcessing(false);
    }
  };

  // Submit Decision
  const handleDecisionSubmit = async (decision) => {
    if (!currentCase) return;
    setIsProcessing(true);
    setProcessingStatusText(`Submitting official border decision: ${decision}...`);
    try {
      const res = await api.post(`/api/cases/${currentCase.id}/decision`, {
        decision,
        comments: officerComments || (decision === 'APPROVE' ? 'Verified all biological and physical document factors.' : 'Flagged for secondary inspection due to flagged anomalies.')
      });
      setDecisionData(res.data);
      
      // Fetch complete audit trail
      const auditRes = await api.get(`/api/audit/${currentCase.id}`);
      setAuditLogs(auditRes.data);
      setActiveStep(11);
    } catch (err) {
      console.error('Decision submission failed:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  // AUTO-RUN BOOTH DEMO SEQUENCE
  useEffect(() => {
    let timer;
    if (isAutoRunning && !isProcessing && activeStep < 10) {
      timer = setTimeout(() => {
        executeStep(activeStep);
      }, 1200);
    } else if (isAutoRunning && activeStep === 10 && !decisionData) {
      // Auto-submit appropriate decision for demo
      timer = setTimeout(() => {
        const autoDec = selectedMode === 'suspicious' ? 'FLAG FOR REVIEW' : 'APPROVE';
        handleDecisionSubmit(autoDec);
        setIsAutoRunning(false);
      }, 2000);
    }
    return () => clearTimeout(timer);
  }, [isAutoRunning, activeStep, isProcessing, currentCase]);

  // Stepper Header items
  const steps = [
    { num: 1, label: 'Document Input' },
    { num: 2, label: 'OCR & MRZ' },
    { num: 3, label: 'Validation' },
    { num: 4, label: 'Forensics' },
    { num: 5, label: 'Live Face' },
    { num: 6, label: 'Face Match' },
    { num: 7, label: 'Cross-Doc' },
    { num: 8, label: 'Identity Graph' },
    { num: 9, label: 'Explainable Risk' },
    { num: 10, label: 'Officer Decision' },
    { num: 11, label: 'Audit Trail' }
  ];

  return (
    <div style={{ padding: '24px 32px', display: 'flex', flexDirection: 'column', gap: '22px' }}>
      {/* Top Controls & Demonstration Mode Selector */}
      <div className="vx-card" style={{ padding: '18px 24px', backgroundColor: '#0d1527', border: '1px solid #1e3a8a' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '14px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <h1 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#f8fafc' }}>
                Booth Verification Workflow
              </h1>
              <span style={{ fontSize: '0.72rem', backgroundColor: '#1e293b', color: '#60a5fa', padding: '2px 8px', borderRadius: '4px', fontFamily: 'var(--font-mono)' }}>
                Case: {currentCase?.case_number || 'INITIALIZING'}
              </span>
            </div>
            <p style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '2px' }}>
              End-to-End Live Identity Screening Pipeline (Pure Local Execution)
            </p>
          </div>

          {/* Mode Switcher */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 600 }}>DEMO MODE:</span>
            <button
              onClick={() => { setSelectedMode('verified'); setIsAutoRunning(false); }}
              style={{
                backgroundColor: selectedMode === 'verified' ? '#059669' : '#1e293b',
                color: 'white',
                border: selectedMode === 'verified' ? '1px solid #10b981' : '1px solid #334155',
                padding: '6px 14px',
                borderRadius: '6px',
                fontSize: '0.82rem',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <CheckCircle2 size={14} />
              <span>MODE 1: VERIFIED CASE</span>
            </button>

            <button
              onClick={() => { setSelectedMode('suspicious'); setIsAutoRunning(false); }}
              style={{
                backgroundColor: selectedMode === 'suspicious' ? '#d97706' : '#1e293b',
                color: 'white',
                border: selectedMode === 'suspicious' ? '1px solid #f59e0b' : '1px solid #334155',
                padding: '6px 14px',
                borderRadius: '6px',
                fontSize: '0.82rem',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <AlertTriangle size={14} />
              <span>MODE 2: SUSPICIOUS CASE</span>
            </button>

            {/* Auto-Run / Pause Controller */}
            <button
              onClick={() => setIsAutoRunning(!isAutoRunning)}
              className={isAutoRunning ? "vx-button-amber" : "vx-button-primary"}
              style={{ padding: '6px 14px', fontSize: '0.82rem' }}
            >
              {isAutoRunning ? <Pause size={14} /> : <Play size={14} />}
              <span>{isAutoRunning ? 'PAUSE BOOTH DEMO' : 'START BOOTH DEMO'}</span>
            </button>

            <button
              onClick={() => initCaseWorkflow(selectedMode)}
              style={{
                background: '#1e293b',
                border: '1px solid #334155',
                color: '#94a3b8',
                borderRadius: '6px',
                padding: '6px 10px',
                cursor: 'pointer'
              }}
              title="Reset Case"
            >
              <RotateCcw size={14} />
            </button>
          </div>
        </div>

        {/* Status Bar */}
        {isProcessing && (
          <div style={{
            marginTop: '14px',
            backgroundColor: 'rgba(59, 130, 246, 0.12)',
            border: '1px solid rgba(59, 130, 246, 0.3)',
            borderRadius: '6px',
            padding: '8px 14px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            color: '#60a5fa',
            fontSize: '0.82rem'
          }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#3b82f6' }} className="pulse-ring" />
            <span style={{ fontWeight: 600 }}>PROCESSING:</span>
            <span>{processingStatusText}</span>
          </div>
        )}
      </div>

      {/* Stepper Progress Bar */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${steps.length}, 1fr)`,
        gap: '6px',
        backgroundColor: '#0c1322',
        padding: '12px',
        borderRadius: '10px',
        border: '1px solid #1e293b'
      }}>
        {steps.map((st) => {
          const isDone = activeStep > st.num || (activeStep === 11 && st.num <= 11);
          const isCurrent = activeStep === st.num;
          return (
            <div
              key={st.num}
              onClick={() => !isProcessing && setActiveStep(st.num)}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                cursor: 'pointer',
                padding: '6px 2px',
                borderRadius: '6px',
                backgroundColor: isCurrent ? 'rgba(59, 130, 246, 0.15)' : 'transparent',
                border: isCurrent ? '1px solid #3b82f6' : '1px solid transparent'
              }}
            >
              <div style={{
                width: '24px',
                height: '24px',
                borderRadius: '50%',
                backgroundColor: isDone ? '#10b981' : isCurrent ? '#2563eb' : '#1e293b',
                color: isDone || isCurrent ? 'white' : '#64748b',
                fontSize: '0.72rem',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '4px'
              }}>
                {isDone ? '✓' : st.num}
              </div>
              <span style={{
                fontSize: '0.65rem',
                fontWeight: isCurrent ? 700 : 500,
                color: isCurrent ? '#93c5fd' : isDone ? '#e2e8f0' : '#64748b',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                maxWidth: '100%'
              }}>
                {st.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* WORKFLOW STAGE CONTENT VIEW */}
      <div className="vx-card" style={{ padding: '28px', minHeight: '480px' }}>
        
        {/* STEP 1: DOCUMENT INPUT & WEBCAM */}
        {activeStep === 1 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#f8fafc' }}>
                  STEP 1 — DOCUMENT INPUT & LIVE BIOMETRIC FEED
                </h2>
                <p style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
                  Ingest primary travel documents and initialize the booth optical camera stream.
                </p>
              </div>
              <span className="badge-demo">
                {selectedMode === 'suspicious' ? 'PERSON B (PETROV)' : 'PERSON A (VANCE)'}
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: '24px' }}>
              {/* Document Previews */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <h3 style={{ fontSize: '0.88rem', fontWeight: 600, color: '#cbd5e1' }}>DOCUMENTS QUEUED FOR ANALYSIS</h3>
                
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
                  {/* Passport Card */}
                  <div style={{ backgroundColor: '#090f1d', border: '1px solid #1e293b', borderRadius: '8px', padding: '10px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                      <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#60a5fa' }}>PASSPORT</span>
                      <span style={{ fontSize: '0.65rem', color: '#34d399' }}>Ready ✓</span>
                    </div>
                    <img 
                      src={`/demo_assets/${selectedMode === 'suspicious' ? 'case2' : 'case1'}_passport.jpg`}
                      alt="Passport"
                      style={{ width: '100%', height: '110px', objectFit: 'cover', borderRadius: '4px', border: '1px solid #1e293b' }}
                    />
                    <div style={{ fontSize: '0.7rem', color: '#94a3b8', marginTop: '6px', textAlign: 'center' }}>
                      Primary Travel Doc
                    </div>
                  </div>

                  {/* Visa Card */}
                  <div style={{ backgroundColor: '#090f1d', border: '1px solid #1e293b', borderRadius: '8px', padding: '10px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                      <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#06b6d4' }}>ENTRY VISA</span>
                      <span style={{ fontSize: '0.65rem', color: '#34d399' }}>Ready ✓</span>
                    </div>
                    <img 
                      src={`/demo_assets/${selectedMode === 'suspicious' ? 'case2' : 'case1'}_visa.jpg`}
                      alt="Visa"
                      style={{ width: '100%', height: '110px', objectFit: 'cover', borderRadius: '4px', border: '1px solid #1e293b' }}
                    />
                    <div style={{ fontSize: '0.7rem', color: '#94a3b8', marginTop: '6px', textAlign: 'center' }}>
                      Electronic Travel Auth
                    </div>
                  </div>

                  {/* ID Card */}
                  <div style={{ backgroundColor: '#090f1d', border: '1px solid #1e293b', borderRadius: '8px', padding: '10px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                      <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#f59e0b' }}>NATIONAL ID</span>
                      <span style={{ fontSize: '0.65rem', color: '#34d399' }}>Ready ✓</span>
                    </div>
                    <img 
                      src={`/demo_assets/${selectedMode === 'suspicious' ? 'case2' : 'case1'}_id.jpg`}
                      alt="ID"
                      style={{ width: '100%', height: '110px', objectFit: 'cover', borderRadius: '4px', border: '1px solid #1e293b' }}
                    />
                    <div style={{ fontSize: '0.7rem', color: '#94a3b8', marginTop: '6px', textAlign: 'center' }}>
                      Secondary National Card
                    </div>
                  </div>
                </div>

                <div style={{
                  backgroundColor: '#0c1322',
                  border: '1px dashed #223456',
                  borderRadius: '8px',
                  padding: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <CheckCircle2 size={18} color="#10b981" />
                    <div>
                      <div style={{ fontSize: '0.82rem', fontWeight: 600, color: '#f8fafc' }}>Document received ✓</div>
                      <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>3 of 3 physical documents synchronized to inspection cache</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Live Webcam Section */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <h3 style={{ fontSize: '0.88rem', fontWeight: 600, color: '#cbd5e1' }}>LIVE FACE CAPTURE STATION</h3>
                
                <div style={{
                  height: '220px',
                  backgroundColor: '#000',
                  borderRadius: '10px',
                  position: 'relative',
                  overflow: 'hidden',
                  border: '2px solid #1e3a8a',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  {/* Real video if camera active */}
                  <video 
                    ref={videoRef} 
                    autoPlay 
                    playsInline 
                    muted 
                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: cameraActive ? 'block' : 'none' }}
                  />

                  {/* Fallback Synthetic Photo if webcam offline */}
                  {!cameraActive && (
                    <img 
                      src={`/demo_assets/${selectedMode === 'suspicious' ? 'case2' : 'case1'}_live_face.jpg`}
                      alt="Synthetic Camera Capture"
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  )}

                  {/* High-tech Viewfinder Overlay */}
                  <div style={{
                    position: 'absolute',
                    top: '12px',
                    left: '12px',
                    fontSize: '0.65rem',
                    color: '#34d399',
                    fontFamily: 'var(--font-mono)',
                    backgroundColor: 'rgba(0,0,0,0.6)',
                    padding: '2px 6px',
                    borderRadius: '4px'
                  }}>
                    {cameraActive ? 'CAM 01: HARDWARE ACTIVE [1080P]' : 'CAM 01: SYNTHETIC BIOMETRIC SENSOR'}
                  </div>

                  <div style={{
                    position: 'absolute',
                    width: '120px',
                    height: '140px',
                    border: '2px dashed rgba(59, 130, 246, 0.7)',
                    borderRadius: '8px',
                    pointerEvents: 'none'
                  }}>
                    <div style={{ position: 'absolute', top: '-1px', left: '-1px', width: '10px', height: '10px', borderTop: '3px solid #60a5fa', borderLeft: '3px solid #60a5fa' }} />
                    <div style={{ position: 'absolute', top: '-1px', right: '-1px', width: '10px', height: '10px', borderTop: '3px solid #60a5fa', borderRight: '3px solid #60a5fa' }} />
                    <div style={{ position: 'absolute', bottom: '-1px', left: '-1px', width: '10px', height: '10px', borderBottom: '3px solid #60a5fa', borderLeft: '3px solid #60a5fa' }} />
                    <div style={{ position: 'absolute', bottom: '-1px', right: '-1px', width: '10px', height: '10px', borderBottom: '3px solid #60a5fa', borderRight: '3px solid #60a5fa' }} />
                  </div>

                  {/* Scanning beam */}
                  <div style={{
                    position: 'absolute',
                    width: '100%',
                    height: '2px',
                    background: 'linear-gradient(90deg, transparent, #3b82f6, transparent)',
                    top: '0'
                  }} className="scanline-beam" />
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#10b981' }} />
                    <span style={{ fontSize: '0.75rem', color: '#e2e8f0', fontWeight: 600 }}>Camera ready ✓</span>
                  </div>
                  <button
                    onClick={captureLivePhoto}
                    style={{
                      background: '#1e293b',
                      color: '#60a5fa',
                      border: '1px solid #3b82f6',
                      padding: '4px 10px',
                      borderRadius: '6px',
                      fontSize: '0.72rem',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    CAPTURE FACE
                  </button>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '12px' }}>
              <button
                onClick={() => executeStep(1)}
                disabled={isProcessing}
                className="vx-button-primary"
                style={{ padding: '12px 24px', fontSize: '0.95rem' }}
              >
                <span>START ANALYSIS</span>
                <ArrowRight size={18} />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: OCR & MRZ */}
        {activeStep === 2 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#f8fafc' }}>
                  STEP 2 — OCR & MACHINE READABLE ZONE (MRZ) EXTRACTION
                </h2>
                <p style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
                  Optical character recognition and ICAO Doc 9303 MRZ checksum decoding.
                </p>
              </div>
              {ocrData?.is_demo_data && <span className="badge-demo">DEMO DATA</span>}
            </div>

            {ocrData ? (
              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '24px' }}>
                {/* Extracted Fields */}
                <div style={{ backgroundColor: '#090f1d', border: '1px solid #1e293b', borderRadius: '10px', padding: '18px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
                    <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#cbd5e1' }}>PARSED IDENTITY FIELDS</span>
                    <span style={{ fontSize: '0.75rem', color: '#34d399', fontWeight: 700 }}>
                      OCR Confidence: {ocrData.ocr_confidence}%
                    </span>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '14px' }}>
                    <div>
                      <div style={{ fontSize: '0.7rem', color: '#64748b' }}>FULL NAME</div>
                      <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#f8fafc' }}>{ocrData.extracted_fields?.name}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.7rem', color: '#64748b' }}>PASSPORT NUMBER</div>
                      <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#60a5fa', fontFamily: 'var(--font-mono)' }}>
                        {ocrData.extracted_fields?.passport_number}
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.7rem', color: '#64748b' }}>NATIONALITY</div>
                      <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#e2e8f0' }}>{ocrData.extracted_fields?.nationality}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.7rem', color: '#64748b' }}>DATE OF BIRTH</div>
                      <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#e2e8f0' }}>{ocrData.extracted_fields?.dob}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.7rem', color: '#64748b' }}>GENDER</div>
                      <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#e2e8f0' }}>{ocrData.extracted_fields?.gender}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.7rem', color: '#64748b' }}>EXPIRY DATE</div>
                      <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#e2e8f0' }}>{ocrData.extracted_fields?.expiry_date}</div>
                    </div>
                  </div>

                  {/* MRZ Lines Raw Display */}
                  <div style={{ marginTop: '18px', backgroundColor: '#050811', border: '1px solid #142036', borderRadius: '6px', padding: '12px' }}>
                    <div style={{ fontSize: '0.68rem', color: '#94a3b8', marginBottom: '6px', fontWeight: 600 }}>
                      ICAO DOC 9303 MRZ RAW STREAM:
                    </div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem', letterSpacing: '0.06em', color: '#38bdf8' }}>
                      <div>{ocrData.extracted_fields?.mrz_line1}</div>
                      <div>{ocrData.extracted_fields?.mrz_line2}</div>
                    </div>
                  </div>
                </div>

                {/* Pipeline Inspector */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ backgroundColor: '#090f1d', border: '1px solid #1e293b', borderRadius: '10px', padding: '16px' }}>
                    <h3 style={{ fontSize: '0.85rem', fontWeight: 700, color: '#cbd5e1', marginBottom: '10px' }}>
                      PIPELINE TELEMETRY
                    </h3>
                    <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.78rem' }}>
                      <li style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#34d399' }}>
                        <Check size={14} /> Image Preprocessing (Grayscale + Otsu)
                      </li>
                      <li style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#34d399' }}>
                        <Check size={14} /> MRZ Region Bounding (Bottom 30% ROI)
                      </li>
                      <li style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#34d399' }}>
                        <Check size={14} /> Field Parsing: {ocrData.engine}
                      </li>
                    </ul>
                  </div>

                  <img 
                    src={`/demo_assets/${selectedMode === 'suspicious' ? 'case2' : 'case1'}_passport.jpg`}
                    alt="Analyzed Document"
                    style={{ width: '100%', height: '140px', objectFit: 'cover', borderRadius: '8px', border: '1px solid #1e293b' }}
                  />
                </div>
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '40px' }}>
                <button onClick={() => executeStep(2)} className="vx-button-primary">
                  <span>RUN OCR & MRZ PARSER</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '12px' }}>
              <button onClick={() => executeStep(3)} className="vx-button-primary">
                <span>PROCEED TO DOCUMENT VALIDATION</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: DOCUMENT VALIDATION */}
        {activeStep === 3 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#f8fafc' }}>
                  STEP 3 — DOCUMENT VALIDATION & CHECKSUM INTEGRITY
                </h2>
                <p style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
                  Real-time algorithmic check of required fields, checksum modulus, chronological sanity, and format syntax.
                </p>
              </div>
              <span className={validationData?.status === 'PASS' ? 'badge-verified' : 'badge-warning'}>
                {validationData?.status || 'VALIDATING'}
              </span>
            </div>

            {validationData ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
                  {validationData.checks?.map((chk, i) => (
                    <div 
                      key={i}
                      style={{
                        backgroundColor: '#090f1d',
                        border: chk.passed ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid rgba(245, 158, 11, 0.4)',
                        borderRadius: '10px',
                        padding: '16px'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                        <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#f8fafc' }}>{chk.name}</span>
                        {chk.passed ? (
                          <span style={{ color: '#34d399', fontSize: '0.85rem', fontWeight: 700 }}>✓ PASS</span>
                        ) : (
                          <span style={{ color: '#fbbf24', fontSize: '0.85rem', fontWeight: 700 }}>⚠ WARNING</span>
                        )}
                      </div>
                      <p style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{chk.detail}</p>
                    </div>
                  ))}
                </div>

                {validationData.requires_warning && (
                  <div style={{
                    backgroundColor: 'rgba(245, 158, 11, 0.12)',
                    border: '1px solid rgba(245, 158, 11, 0.3)',
                    borderRadius: '8px',
                    padding: '12px 16px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    color: '#fbbf24',
                    fontSize: '0.82rem'
                  }}>
                    <AlertTriangle size={20} />
                    <span>
                      <strong>Warning Flagged:</strong> Sub-code typography variance detected in document format check. Elevated forensic inspection recommended.
                    </span>
                  </div>
                )}
              </div>
            ) : (
              <button onClick={() => executeStep(3)} className="vx-button-primary">Execute Validation</button>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '12px' }}>
              <button onClick={() => executeStep(4)} className="vx-button-primary">
                <span>CONTINUE TO FORENSIC ANALYSIS</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: FORENSIC ANALYSIS */}
        {activeStep === 4 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#f8fafc' }}>
                  STEP 4 — OPENCV FORENSIC ANALYSIS & ERROR LEVEL ANALYSIS (ELA)
                </h2>
                <p style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
                  Sub-pixel image quality, compression matrix delta, and photo-region boundary integrity.
                </p>
              </div>
              <span className={forensicData?.overall_status === 'CLEAR' ? 'badge-verified' : 'badge-suspicious'}>
                {forensicData?.overall_status || 'ANALYZING'}
              </span>
            </div>

            {forensicData ? (
              <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: '24px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {/* Scores Grid */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
                    <div style={{ backgroundColor: '#090f1d', border: '1px solid #1e293b', borderRadius: '8px', padding: '12px' }}>
                      <div style={{ fontSize: '0.7rem', color: '#64748b' }}>OPTICAL SHARPNESS</div>
                      <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#f8fafc' }}>{forensicData.quality_score}%</div>
                    </div>
                    <div style={{ backgroundColor: '#090f1d', border: '1px solid #1e293b', borderRadius: '8px', padding: '12px' }}>
                      <div style={{ fontSize: '0.7rem', color: '#64748b' }}>ELA CONSISTENCY</div>
                      <div style={{ fontSize: '1.2rem', fontWeight: 800, color: forensicData.ela_score < 70 ? '#fb7185' : '#34d399' }}>
                        {forensicData.ela_score}%
                      </div>
                    </div>
                    <div style={{ backgroundColor: '#090f1d', border: '1px solid #1e293b', borderRadius: '8px', padding: '12px' }}>
                      <div style={{ fontSize: '0.7rem', color: '#64748b' }}>PHOTO REGION INTEGRITY</div>
                      <div style={{ fontSize: '1.2rem', fontWeight: 800, color: forensicData.photo_tamper_score < 70 ? '#fb7185' : '#34d399' }}>
                        {forensicData.photo_tamper_score}%
                      </div>
                    </div>
                  </div>

                  {/* Findings Breakdown */}
                  <div style={{ backgroundColor: '#090f1d', border: '1px solid #1e293b', borderRadius: '10px', padding: '16px' }}>
                    <h3 style={{ fontSize: '0.85rem', fontWeight: 700, color: '#cbd5e1', marginBottom: '12px' }}>
                      FORENSIC INDICATORS & FINDINGS
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {forensicData.findings?.map((f, i) => (
                        <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '0.8rem' }}>
                          {f.status === 'CLEAR' ? (
                            <CheckCircle2 size={16} color="#34d399" style={{ flexShrink: 0, marginTop: '2px' }} />
                          ) : (
                            <AlertTriangle size={16} color="#fbbf24" style={{ flexShrink: 0, marginTop: '2px' }} />
                          )}
                          <div>
                            <span style={{ fontWeight: 600, color: f.status === 'CLEAR' ? '#e2e8f0' : '#fbbf24' }}>
                              {f.indicator}:
                            </span>{' '}
                            <span style={{ color: '#94a3b8' }}>{f.detail}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '12px' }}>
                    <button
                      onClick={() => setShowEvidenceModal(true)}
                      className="vx-button-secondary"
                      style={{ padding: '8px 16px', fontSize: '0.85rem' }}
                    >
                      <Eye size={16} />
                      <span>[ VIEW FORENSIC EVIDENCE HEATMAP ]</span>
                    </button>
                  </div>
                </div>

                {/* Evidence Heatmap Preview */}
                <div style={{ backgroundColor: '#090f1d', border: '1px solid #1e293b', borderRadius: '10px', padding: '16px', textAlign: 'center' }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#cbd5e1', marginBottom: '8px', textAlign: 'left' }}>
                    ELA HEATMAP OVERLAY PREVIEW
                  </div>
                  <img 
                    src={forensicData.heatmap_relative_url || `/demo_assets/${selectedMode === 'suspicious' ? 'case2' : 'case1'}_passport.jpg`}
                    alt="Forensic Evidence"
                    style={{ width: '100%', height: '220px', objectFit: 'contain', borderRadius: '6px', backgroundColor: '#000' }}
                  />
                  <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '8px' }}>
                    {forensicData.tamper_detected 
                      ? '⚠ Red outline indicates localized compression divergence (splice artifact)' 
                      : '✓ Uniform error gradient across substrate'}
                  </div>
                </div>
              </div>
            ) : (
              <button onClick={() => executeStep(4)} className="vx-button-primary">Execute Forensics</button>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '12px' }}>
              <button onClick={() => executeStep(5)} className="vx-button-primary">
                <span>CONTINUE TO BIOMETRICS</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}

        {/* STEP 5 & 6: BIOMETRIC FACE VERIFICATION */}
        {(activeStep === 5 || activeStep === 6) && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#f8fafc' }}>
                  STEP 5 & 6 — BIOMETRIC FACE COMPARISON & LIVENESS
                </h2>
                <p style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
                  Cross-matching live booth video frame against high-resolution passport reference portrait.
                </p>
              </div>
              {faceData && (
                <span className={faceData.match_status === 'MATCH' ? 'badge-verified' : 'badge-warning'}>
                  {faceData.match_status}
                </span>
              )}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
              {/* Document Photo */}
              <div style={{ backgroundColor: '#090f1d', border: '1px solid #1e293b', borderRadius: '10px', padding: '18px', textAlign: 'center' }}>
                <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#60a5fa', marginBottom: '10px' }}>
                  DOCUMENT REFERENCE PORTRAIT
                </div>
                <img 
                  src={`/demo_assets/${selectedMode === 'suspicious' ? 'case2' : 'case1'}_passport.jpg`}
                  alt="Passport Photo Reference"
                  style={{ width: '100%', height: '220px', objectFit: 'contain', borderRadius: '8px', backgroundColor: '#050811' }}
                />
                <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: '8px' }}>
                  Source: ICAO Document RFID / Optical Scan
                </div>
              </div>

              {/* Live Webcam Frame */}
              <div style={{ backgroundColor: '#090f1d', border: '1px solid #1e293b', borderRadius: '10px', padding: '18px', textAlign: 'center' }}>
                <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#34d399', marginBottom: '10px' }}>
                  LIVE BOOTH CAPTURE FRAME
                </div>
                <img 
                  src={capturedFaceUrl || `/demo_assets/${selectedMode === 'suspicious' ? 'case2' : 'case1'}_live_face.jpg`}
                  alt="Live Capture"
                  style={{ width: '100%', height: '220px', objectFit: 'contain', borderRadius: '8px', backgroundColor: '#050811' }}
                />
                <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: '8px' }}>
                  Source: Hardware HD Sensor (Anti-Spoofing: Verified)
                </div>
              </div>
            </div>

            {/* Verification Telemetry */}
            {faceData ? (
              <div style={{
                backgroundColor: '#0c1322',
                border: '1px solid #1e293b',
                borderRadius: '10px',
                padding: '18px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-around',
                flexWrap: 'wrap',
                gap: '14px'
              }}>
                <div>
                  <div style={{ fontSize: '0.72rem', color: '#64748b' }}>SIMILARITY SCORE</div>
                  <div style={{ fontSize: '1.4rem', fontWeight: 800, color: faceData.similarity_score >= 80 ? '#34d399' : '#fbbf24' }}>
                    {faceData.similarity_score}%
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '0.72rem', color: '#64748b' }}>LIVENESS STATUS</div>
                  <div style={{ fontSize: '1.1rem', fontWeight: 700, color: faceData.liveness_status === 'REAL' ? '#34d399' : '#fbbf24' }}>
                    {faceData.liveness_status}
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '0.72rem', color: '#64748b' }}>AI ENGINE CLASSIFICATION</div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#93c5fd' }}>
                    {faceData.engine_label}
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '0.72rem', color: '#64748b' }}>VERDICT</div>
                  <div style={{ fontSize: '1.1rem', fontWeight: 800, color: faceData.match_status === 'MATCH' ? '#34d399' : '#fbbf24' }}>
                    {faceData.match_status}
                  </div>
                </div>
              </div>
            ) : (
              <button onClick={() => executeStep(6)} className="vx-button-primary">Execute Biometric Match</button>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '12px' }}>
              <button onClick={() => executeStep(7)} className="vx-button-primary">
                <span>CONTINUE TO CROSS-DOCUMENT CHECK</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}

        {/* STEP 7: CROSS-DOCUMENT CONSISTENCY */}
        {activeStep === 7 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#f8fafc' }}>
                  STEP 7 — CROSS-DOCUMENT CONSISTENCY MATRIX
                </h2>
                <p style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
                  Attribute cross-correlation between Passport, Visa, and National Identity Card.
                </p>
              </div>
              <span className={crossCheckData?.overall_status === 'CONSISTENT' ? 'badge-verified' : 'badge-suspicious'}>
                {crossCheckData?.overall_status || 'CHECKING'}
              </span>
            </div>

            {crossCheckData ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                {/* Warning Banner if Mismatch */}
                {!crossCheckData.is_consistent && (
                  <div style={{
                    backgroundColor: 'rgba(239, 68, 68, 0.14)',
                    border: '1px solid rgba(239, 68, 68, 0.4)',
                    borderRadius: '8px',
                    padding: '14px 18px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '14px',
                    color: '#f87171'
                  }}>
                    <AlertOctagon size={24} />
                    <div>
                      <div style={{ fontSize: '0.92rem', fontWeight: 800 }}>⚠ CROSS-DOCUMENT MISMATCH DETECTED</div>
                      <div style={{ fontSize: '0.8rem', color: '#fca5a5', marginTop: '2px' }}>
                        Date of Birth conflict: Passport DOB reads <strong>14 MAY 2007</strong>, while National ID reads <strong>14 MAY 2008</strong>.
                      </div>
                    </div>
                  </div>
                )}

                {/* Matrix Table */}
                <div style={{ backgroundColor: '#090f1d', border: '1px solid #1e293b', borderRadius: '10px', overflow: 'hidden' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid #1e293b', backgroundColor: '#0c1322', color: '#64748b', fontSize: '0.75rem', textTransform: 'uppercase' }}>
                        <th style={{ padding: '14px 18px' }}>Field</th>
                        <th style={{ padding: '14px 18px' }}>Passport Value</th>
                        <th style={{ padding: '14px 18px' }}>Visa Value</th>
                        <th style={{ padding: '14px 18px' }}>National ID Value</th>
                        <th style={{ padding: '14px 18px', textAlign: 'center' }}>Consistency</th>
                      </tr>
                    </thead>
                    <tbody>
                      {Object.entries(crossCheckData.matrix || {}).map(([key, row]) => (
                        <tr key={key} style={{ borderBottom: '1px solid #141f36' }}>
                          <td style={{ padding: '14px 18px', fontWeight: 600, color: '#f8fafc', textTransform: 'capitalize' }}>
                            {key === 'dob' ? 'Date of Birth (DOB)' : key}
                          </td>
                          <td style={{ padding: '14px 18px', color: '#94a3b8', fontFamily: 'var(--font-mono)' }}>
                            {row.passport}
                          </td>
                          <td style={{ padding: '14px 18px', color: '#94a3b8', fontFamily: 'var(--font-mono)' }}>
                            {row.visa}
                          </td>
                          <td style={{
                            padding: '14px 18px',
                            color: !row.match ? '#fb7185' : '#94a3b8',
                            fontFamily: 'var(--font-mono)',
                            fontWeight: !row.match ? 700 : 500
                          }}>
                            {row.id_card}
                          </td>
                          <td style={{ padding: '14px 18px', textAlign: 'center' }}>
                            {row.match ? (
                              <span style={{ color: '#34d399', fontWeight: 700 }}>✓ PASS</span>
                            ) : (
                              <span style={{ color: '#fb7185', fontWeight: 700 }}>✗ MISMATCH</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <button onClick={() => executeStep(7)} className="vx-button-primary">Execute Cross-Check</button>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '12px' }}>
              <button onClick={() => executeStep(8)} className="vx-button-primary">
                <span>VIEW IDENTITY GRAPH</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}

        {/* STEP 8: IDENTITY GRAPH */}
        {activeStep === 8 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#f8fafc' }}>
                  STEP 8 — ENTITY IDENTITY GRAPH (NEO4J SCHEMA)
                </h2>
                <p style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
                  Multi-modal graph correlating Person, Credentials, Biometric captures, and Forensic evidence nodes.
                </p>
              </div>
              <span className="badge-demo">
                {graphData?.graph_engine || 'Graph Engine Active'}
              </span>
            </div>

            {/* Interactive SVG Node-Link Graph */}
            <div style={{
              height: '360px',
              backgroundColor: '#070c18',
              border: '1px solid #1e3a8a',
              borderRadius: '12px',
              position: 'relative',
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <svg width="100%" height="100%" viewBox="0 0 800 360">
                {/* Background grid */}
                <defs>
                  <pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse">
                    <path d="M 30 0 L 0 0 0 30" fill="none" stroke="#101a30" strokeWidth="1" />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#grid)" />

                {/* Edges from Center Person */}
                {/* Person to Passport */}
                <line x1="400" y1="180" x2="180" y2="90" stroke="#3b82f6" strokeWidth="2" strokeDasharray="4" />
                <text x="280" y="125" fill="#60a5fa" fontSize="10" fontFamily="sans-serif">OWNS</text>

                {/* Person to Visa */}
                <line x1="400" y1="180" x2="620" y2="90" stroke="#3b82f6" strokeWidth="2" strokeDasharray="4" />
                <text x="510" y="125" fill="#60a5fa" fontSize="10" fontFamily="sans-serif">OWNS</text>

                {/* Person to ID */}
                <line x1="400" y1="180" x2="180" y2="280" stroke={selectedMode === 'suspicious' ? '#f59e0b' : '#3b82f6'} strokeWidth="2" />
                <text x="280" y="240" fill={selectedMode === 'suspicious' ? '#f59e0b' : '#60a5fa'} fontSize="10" fontFamily="sans-serif">OWNS</text>

                {/* Person to Face */}
                <line x1="400" y1="180" x2="620" y2="280" stroke="#8b5cf6" strokeWidth="2" />
                <text x="510" y="240" fill="#a78bfa" fontSize="10" fontFamily="sans-serif">HAS FACE</text>

                {/* Person to Evidence */}
                <line x1="400" y1="180" x2="400" y2="30" stroke={selectedMode === 'suspicious' ? '#ef4444' : '#10b981'} strokeWidth="2" />
                <text x="410" y="90" fill={selectedMode === 'suspicious' ? '#ef4444' : '#34d399'} fontSize="10" fontFamily="sans-serif">ASSOCIATED WITH</text>

                {/* Alert edge if suspicious */}
                {selectedMode === 'suspicious' && (
                  <>
                    <line x1="180" y1="280" x2="60" y2="320" stroke="#dc2626" strokeWidth="3" />
                    <circle cx="60" cy="320" r="22" fill="#7f1d1d" stroke="#ef4444" strokeWidth="2" />
                    <text x="60" y="324" fill="#fecaca" fontSize="9" fontWeight="bold" textAnchor="middle">ALERT</text>
                  </>
                )}

                {/* Center Node: Person */}
                <circle cx="400" cy="180" r="42" fill="#1e3a8a" stroke="#3b82f6" strokeWidth="3" />
                <text x="400" y="178" fill="#ffffff" fontSize="11" fontWeight="bold" textAnchor="middle">
                  {selectedMode === 'suspicious' ? 'PETROV, V.' : 'VANCE, A.'}
                </text>
                <text x="400" y="194" fill="#93c5fd" fontSize="9" textAnchor="middle">PERSON</text>

                {/* Passport Node */}
                <circle cx="180" cy="90" r="32" fill="#064e3b" stroke="#10b981" strokeWidth="2" />
                <text x="180" y="88" fill="#ffffff" fontSize="10" fontWeight="bold" textAnchor="middle">PASSPORT</text>
                <text x="180" y="102" fill="#6ee7b7" fontSize="8" textAnchor="middle">DOC 9303</text>

                {/* Visa Node */}
                <circle cx="620" cy="90" r="32" fill="#164e63" stroke="#06b6d4" strokeWidth="2" />
                <text x="620" y="88" fill="#ffffff" fontSize="10" fontWeight="bold" textAnchor="middle">VISA</text>
                <text x="620" y="102" fill="#67e8f9" fontSize="8" textAnchor="middle">ETA MULTI</text>

                {/* ID Card Node */}
                <circle 
                  cx="180" 
                  cy="280" 
                  r="32" 
                  fill={selectedMode === 'suspicious' ? '#78350f' : '#064e3b'} 
                  stroke={selectedMode === 'suspicious' ? '#f59e0b' : '#10b981'} 
                  strokeWidth="2" 
                />
                <text x="180" y="278" fill="#ffffff" fontSize="10" fontWeight="bold" textAnchor="middle">NAT ID</text>
                <text x="180" y="292" fill={selectedMode === 'suspicious' ? '#fde68a' : '#6ee7b7'} fontSize="8" textAnchor="middle">
                  {selectedMode === 'suspicious' ? 'DOB 2008 ⚠' : 'VERIFIED'}
                </text>

                {/* Face Node */}
                <circle cx="620" cy="280" r="32" fill="#4c1d95" stroke="#8b5cf6" strokeWidth="2" />
                <text x="620" y="278" fill="#ffffff" fontSize="10" fontWeight="bold" textAnchor="middle">LIVE FACE</text>
                <text x="620" y="292" fill="#c4b5fd" fontSize="8" textAnchor="middle">
                  {selectedMode === 'suspicious' ? 'REVIEW (58%)' : 'MATCH (96%)'}
                </text>

                {/* Forensic Evidence Node */}
                <circle 
                  cx="400" 
                  cy="30" 
                  r="28" 
                  fill={selectedMode === 'suspicious' ? '#7f1d1d' : '#064e3b'} 
                  stroke={selectedMode === 'suspicious' ? '#ef4444' : '#22c55e'} 
                  strokeWidth="2" 
                />
                <text x="400" y="28" fill="#ffffff" fontSize="9" fontWeight="bold" textAnchor="middle">FORENSIC</text>
                <text x="400" y="40" fill={selectedMode === 'suspicious' ? '#fca5a5' : '#86efac'} fontSize="8" textAnchor="middle">
                  {selectedMode === 'suspicious' ? 'TAMPER ELA' : 'CLEAR'}
                </text>
              </svg>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '12px' }}>
              <button onClick={() => executeStep(9)} className="vx-button-primary">
                <span>GENERATE EXPLAINABLE RISK REPORT</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}

        {/* STEP 9: EXPLAINABLE RISK ASSESSMENT */}
        {activeStep === 9 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#f8fafc' }}>
                  STEP 9 — EXPLAINABLE RISK INTELLIGENCE ENGINE
                </h2>
                <p style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
                  Deterministic multi-variable risk scoring with transparent causal explanations.
                </p>
              </div>
              <span className={riskData?.risk_level === 'LOW' ? 'badge-verified' : 'badge-warning'}>
                RISK LEVEL: {riskData?.risk_level || 'EVALUATING'}
              </span>
            </div>

            {riskData ? (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr', gap: '24px' }}>
                {/* Risk Score Gauge Card */}
                <div style={{
                  backgroundColor: '#090f1d',
                  border: '1px solid #1e293b',
                  borderRadius: '12px',
                  padding: '24px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textAlign: 'center'
                }}>
                  <div style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase' }}>
                    OVERALL RISK INDEX
                  </div>

                  <div style={{
                    fontSize: '3.5rem',
                    fontWeight: 900,
                    letterSpacing: '-0.03em',
                    color: riskData.overall_score < 40 ? '#34d399' : riskData.overall_score < 70 ? '#fbbf24' : '#ef4444',
                    margin: '10px 0'
                  }}>
                    {riskData.overall_score} <span style={{ fontSize: '1.4rem', color: '#64748b' }}>/ 100</span>
                  </div>

                  <div style={{
                    fontSize: '0.95rem',
                    fontWeight: 700,
                    color: riskData.risk_level === 'LOW' ? '#34d399' : '#fbbf24'
                  }}>
                    {riskData.risk_level === 'LOW' ? 'LOW RISK — CLEARANCE ELIGIBLE' : 'MEDIUM RISK — SECONDARY REVIEW REQUIRED'}
                  </div>

                  {/* Factor point breakdown */}
                  <div style={{ width: '100%', marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.78rem' }}>
                    {Object.entries(riskData.evidence_breakdown || {}).map(([cat, val]) => (
                      <div key={cat} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #141e33', paddingBottom: '4px' }}>
                        <span style={{ color: '#94a3b8' }}>{cat}:</span>
                        <span style={{ fontWeight: 700, color: val.points > 0 ? '#fbbf24' : '#34d399' }}>
                          {val.status} (+{val.points} pts)
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Explainable "WHY?" Card */}
                <div style={{ backgroundColor: '#090f1d', border: '1px solid #1e293b', borderRadius: '12px', padding: '24px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
                    <HelpCircle size={20} color="#60a5fa" />
                    <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#f8fafc' }}>
                      WHY? — SUPPORTING EVIDENCE BREAKDOWN
                    </h3>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
                    {riskData.factors?.map((fact, i) => (
                      <div key={i} style={{
                        backgroundColor: '#050a14',
                        borderLeft: riskData.risk_level === 'LOW' ? '4px solid #10b981' : '4px solid #f59e0b',
                        padding: '10px 14px',
                        borderRadius: '0 6px 6px 0',
                        fontSize: '0.85rem',
                        color: '#e2e8f0'
                      }}>
                        {fact}
                      </div>
                    ))}
                  </div>

                  <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#cbd5e1', marginBottom: '8px' }}>
                    POLICY RECOMMENDATIONS:
                  </div>
                  <ul style={{ listStyle: 'disc', paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.8rem', color: '#94a3b8' }}>
                    {riskData.recommendations?.map((rec, i) => (
                      <li key={i}>{rec}</li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <button onClick={() => executeStep(9)} className="vx-button-primary">Calculate Risk</button>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '12px' }}>
              <button onClick={() => executeStep(10)} className="vx-button-primary">
                <span>SUBMIT TO OFFICER FOR FINAL DECISION</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}

        {/* STEP 10: OFFICER DECISION */}
        {activeStep === 10 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#f8fafc' }}>
                  STEP 10 — OFFICER ADJUDICATION & FINAL DECISION
                </h2>
                <p style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
                  Human-in-the-loop sovereign decision. AI recommendations inform, but officer decides.
                </p>
              </div>
              <span className="badge-demo">
                Chief Officer Elena Rostova
              </span>
            </div>

            {/* Evidence Summary Table */}
            <div style={{
              backgroundColor: '#090f1d',
              border: '1px solid #1e293b',
              borderRadius: '10px',
              padding: '20px',
              display: 'grid',
              gridTemplateColumns: 'repeat(4, 1fr)',
              gap: '16px'
            }}>
              <div>
                <div style={{ fontSize: '0.72rem', color: '#64748b' }}>TRAVELLER</div>
                <div style={{ fontSize: '0.92rem', fontWeight: 700, color: '#f8fafc' }}>
                  {currentCase?.traveller_name || (selectedMode === 'suspicious' ? 'VIKTOR KONSTANTIN PETROV' : 'ALEXANDER MARCUS VANCE')}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '0.72rem', color: '#64748b' }}>RISK SCORE</div>
                <div style={{ fontSize: '0.92rem', fontWeight: 700, color: selectedMode === 'suspicious' ? '#fbbf24' : '#34d399' }}>
                  {riskData?.overall_score || (selectedMode === 'suspicious' ? '68 / 100 (MEDIUM)' : '12 / 100 (LOW)')}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '0.72rem', color: '#64748b' }}>FORENSICS</div>
                <div style={{ fontSize: '0.92rem', fontWeight: 700, color: selectedMode === 'suspicious' ? '#fbbf24' : '#34d399' }}>
                  {selectedMode === 'suspicious' ? 'REVIEW REQUIRED' : 'CLEAR'}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '0.72rem', color: '#64748b' }}>BIOMETRIC MATCH</div>
                <div style={{ fontSize: '0.92rem', fontWeight: 700, color: selectedMode === 'suspicious' ? '#fbbf24' : '#34d399' }}>
                  {selectedMode === 'suspicious' ? '58.4% (REVIEW)' : '96.8% (MATCH)'}
                </div>
              </div>
            </div>

            {/* Officer Comments Area */}
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '8px' }}>
                OFFICER INSPECTION NOTES & COMMENTS
              </label>
              <textarea
                value={officerComments}
                onChange={(e) => setOfficerComments(e.target.value)}
                placeholder={selectedMode === 'suspicious' 
                  ? "Traveller flagged for secondary inspection due to National ID DOB discrepancy (2008 vs 2007) and localized ELA photo artifact." 
                  : "All electronic biometric landmarks and substrate security patterns confirmed genuine. Granted passage."}
                rows={3}
                style={{
                  width: '100%',
                  backgroundColor: '#070c18',
                  border: '1px solid #1e293b',
                  borderRadius: '8px',
                  padding: '12px',
                  color: '#f8fafc',
                  fontSize: '0.88rem',
                  fontFamily: 'inherit',
                  outline: 'none'
                }}
              />
            </div>

            {/* Decision Action Buttons */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '18px',
              padding: '20px 0',
              borderTop: '1px solid #1e293b'
            }}>
              <button
                onClick={() => handleDecisionSubmit('APPROVE')}
                disabled={isProcessing}
                className="vx-button-emerald"
                style={{ padding: '14px 28px', fontSize: '1rem', minWidth: '160px' }}
              >
                <Check size={20} />
                <span>APPROVE</span>
              </button>

              <button
                onClick={() => handleDecisionSubmit('FLAG FOR REVIEW')}
                disabled={isProcessing}
                className="vx-button-amber"
                style={{ padding: '14px 28px', fontSize: '1rem', minWidth: '180px' }}
              >
                <AlertTriangle size={20} />
                <span>FLAG FOR REVIEW</span>
              </button>

              <button
                onClick={() => handleDecisionSubmit('REJECT')}
                disabled={isProcessing}
                className="vx-button-rose"
                style={{ padding: '14px 28px', fontSize: '1rem', minWidth: '160px' }}
              >
                <X size={20} />
                <span>REJECT</span>
              </button>
            </div>
          </div>
        )}

        {/* STEP 11: COMPLETE AUDIT TRAIL */}
        {activeStep === 11 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#f8fafc' }}>
                  STEP 11 — COMPLETE CRYPTOGRAPHIC AUDIT TRAIL
                </h2>
                <p style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
                  Immutable event ledger containing timestamps, officer identities, action parameters, and decision hashes.
                </p>
              </div>
              <span className="badge-verified">
                CASE RESOLVED: {decisionData?.decision || 'COMPLETED'}
              </span>
            </div>

            {/* Audit Timeline */}
            <div style={{
              backgroundColor: '#090f1d',
              border: '1px solid #1e293b',
              borderRadius: '10px',
              padding: '20px'
            }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {auditLogs.map((log, i) => (
                  <div key={log.id || i} style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '14px',
                    borderBottom: i < auditLogs.length - 1 ? '1px solid #141f36' : 'none',
                    paddingBottom: '12px'
                  }}>
                    <div style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: '50%',
                      backgroundColor: '#1e293b',
                      border: '1px solid #3b82f6',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#60a5fa',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      flexShrink: 0
                    }}>
                      {i + 1}
                    </div>

                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#f8fafc' }}>{log.action}</span>
                        <span style={{ fontSize: '0.72rem', color: '#64748b', fontFamily: 'var(--font-mono)' }}>{log.timestamp}</span>
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '2px' }}>
                        Officer: <span style={{ color: '#cbd5e1' }}>{log.officer}</span> | Outcome: <span style={{ color: '#34d399', fontWeight: 600 }}>{log.result}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '12px' }}>
              <button
                onClick={() => navigate('/dashboard')}
                className="vx-button-secondary"
              >
                <span>Return to Dashboard</span>
              </button>

              <button
                onClick={() => {
                  const nextMode = selectedMode === 'verified' ? 'suspicious' : 'verified';
                  setSelectedMode(nextMode);
                  setIsAutoRunning(true);
                }}
                className={selectedMode === 'verified' ? "vx-button-amber" : "vx-button-emerald"}
              >
                <span>
                  {selectedMode === 'verified' ? 'TEST DEMO MODE 2: SUSPICIOUS CASE' : 'TEST DEMO MODE 1: VERIFIED CASE'}
                </span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* FORENSIC EVIDENCE MODAL */}
      {showEvidenceModal && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(0,0,0,0.85)',
          backdropFilter: 'blur(6px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 100,
          padding: '20px'
        }}>
          <div className="vx-card" style={{ maxWidth: '800px', width: '100%', padding: '24px', backgroundColor: '#0d1527' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
              <div>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#f8fafc' }}>
                  FORENSIC EVIDENCE INSPECTOR — ERROR LEVEL ANALYSIS
                </h3>
                <p style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                  OpenCV 90% Q-factor Differential Error Matrix with Chrominance Isolation
                </p>
              </div>
              <button
                onClick={() => setShowEvidenceModal(false)}
                style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: '1.2rem' }}
              >
                ✕
              </button>
            </div>

            <div style={{ textAlign: 'center', backgroundColor: '#000', borderRadius: '8px', padding: '12px' }}>
              <img 
                src={forensicData?.heatmap_relative_url || `/demo_assets/${selectedMode === 'suspicious' ? 'case2' : 'case1'}_passport.jpg`}
                alt="Forensic Evidence Overlay"
                style={{ maxHeight: '420px', maxWidth: '100%', objectFit: 'contain' }}
              />
            </div>

            <div style={{ marginTop: '16px', fontSize: '0.8rem', color: '#cbd5e1' }}>
              {selectedMode === 'suspicious' ? (
                <div style={{ color: '#fb7185' }}>
                  <strong>Tamper Finding:</strong> The red outlined box marks an area of localized high-frequency compression delta. The passport photograph exhibits differential resaving noise relative to the Guilloche vector substrate.
                </div>
              ) : (
                <div style={{ color: '#34d399' }}>
                  <strong>Integrity Finding:</strong> ELA variance ratio is 1.08x (well within normal 1.45x threshold). Uniform compression blocks detected across all four document quadrants.
                </div>
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '18px' }}>
              <button onClick={() => setShowEvidenceModal(false)} className="vx-button-primary">
                Close Evidence Inspector
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

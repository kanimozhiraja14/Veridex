from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import Optional, Dict, Any
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Case, CrossDocumentCheck, RiskAssessment, AuditLog, ForensicResult, FaceVerification
from app.services.cross_check import run_cross_document_comparison
from app.services.risk_engine import compute_explainable_risk
from app.services.graph_service import build_identity_graph_data

router = APIRouter(tags=["Verification & Intelligence"])

class CrossCheckRequest(BaseModel):
    case_id: str

class RiskAnalyzeRequest(BaseModel):
    case_id: str

@router.post("/api/verification/cross-check")
def perform_cross_check(data: CrossCheckRequest, db: Session = Depends(get_db)):
    case = db.query(Case).filter(Case.id == data.case_id).first()
    if not case:
        raise HTTPException(status_code=404, detail="Case not found")
        
    is_suspicious = (case.demo_mode == "suspicious")
    result = run_cross_document_comparison({"traveller_name": case.traveller_name}, is_suspicious=is_suspicious)
    
    check_rec = CrossDocumentCheck(
        case_id=case.id,
        overall_status=result["overall_status"],
        comparison_matrix=result["matrix"],
        mismatched_fields=result["mismatched_fields"]
    )
    db.add(check_rec)
    
    audit = AuditLog(
        case_id=case.id,
        officer_name="Officer Elena Rostova",
        action="CROSS_DOCUMENT_CHECK_COMPLETED",
        result=result["overall_status"],
        details={"status": result["overall_status"], "mismatched": len(result["mismatched_fields"])}
    )
    db.add(audit)
    db.commit()
    
    return result

@router.get("/api/identity/{case_id}/graph")
def get_identity_graph(case_id: str, db: Session = Depends(get_db)):
    case = db.query(Case).filter(Case.id == case_id).first()
    if not case:
        raise HTTPException(status_code=404, detail="Case not found")
        
    is_suspicious = (case.demo_mode == "suspicious")
    graph_data = build_identity_graph_data({
        "traveller_name": case.traveller_name,
        "passport_number": case.passport_number,
        "nationality": case.nationality,
        "dob": case.dob or ("14 MAY 2007" if is_suspicious else "12 AUG 1991"),
        "id_number": "ELB-44102-9" if is_suspicious else "GBR-99210-4"
    }, is_suspicious=is_suspicious)
    
    return graph_data

@router.post("/api/risk/analyze")
def analyze_risk(data: RiskAnalyzeRequest, db: Session = Depends(get_db)):
    case = db.query(Case).filter(Case.id == data.case_id).first()
    if not case:
        raise HTTPException(status_code=404, detail="Case not found")
        
    is_suspicious = (case.demo_mode == "suspicious")
    
    # Query latest checks
    forensic = db.query(ForensicResult).join(Case.documents).filter(Case.id == case.id).first()
    forensics_status = forensic.overall_status if forensic else ("REVIEW REQUIRED" if is_suspicious else "CLEAR")
    
    face = db.query(FaceVerification).filter(FaceVerification.case_id == case.id).order_by(FaceVerification.created_at.desc()).first()
    face_status = face.match_status if face else ("REVIEW" if is_suspicious else "MATCH")
    
    cross = db.query(CrossDocumentCheck).filter(CrossDocumentCheck.case_id == case.id).order_by(CrossDocumentCheck.created_at.desc()).first()
    cross_status = cross.overall_status if cross else ("MISMATCH" if is_suspicious else "CONSISTENT")
    
    doc_validation_status = "WARNING" if is_suspicious else "PASS"
    
    risk_data = compute_explainable_risk(
        doc_validation_status=doc_validation_status,
        forensics_status=forensics_status,
        face_status=face_status,
        cross_check_status=cross_status,
        is_suspicious_demo=is_suspicious
    )
    
    # Update case risk
    case.risk_score = risk_data["overall_score"]
    case.risk_level = risk_data["risk_level"]
    case.status = "Pending Review" if risk_data["risk_level"] != "LOW" else "Active"
    
    risk_rec = RiskAssessment(
        case_id=case.id,
        overall_score=risk_data["overall_score"],
        risk_level=risk_data["risk_level"],
        factors=risk_data["factors"],
        evidence_breakdown=risk_data["evidence_breakdown"],
        recommendations=risk_data["recommendations"]
    )
    db.add(risk_rec)
    
    audit = AuditLog(
        case_id=case.id,
        officer_name="Officer Elena Rostova",
        action="RISK_ASSESSMENT_GENERATED",
        result=f"{risk_data['risk_level']} ({risk_data['overall_score']}/100)",
        details={"score": risk_data["overall_score"], "level": risk_data["risk_level"], "factors": risk_data["factors"]}
    )
    db.add(audit)
    db.commit()
    
    return risk_data

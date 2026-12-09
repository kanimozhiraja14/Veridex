import random
from datetime import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Case, OfficerDecision, AuditLog, Document, RiskAssessment
from app.auth import get_current_user, User

router = APIRouter(prefix="/api/cases", tags=["Cases"])

class CaseCreate(BaseModel):
    traveller_name: Optional[str] = "Demo Person"
    nationality: Optional[str] = "Unknown"
    passport_number: Optional[str] = "Unknown"
    demo_mode: Optional[str] = "custom"  # verified, suspicious, custom

class DecisionSubmit(BaseModel):
    decision: str  # APPROVE, FLAG FOR REVIEW, REJECT
    comments: Optional[str] = ""

@router.post("", status_code=status.HTTP_201_CREATED)
def create_case(data: CaseCreate, db: Session = Depends(get_db)):
    case_num = f"VX-{datetime.utcnow().strftime('%y%m%d')}-{random.randint(1000, 9999)}"
    new_case = Case(
        case_number=case_num,
        traveller_name=data.traveller_name,
        nationality=data.nationality,
        passport_number=data.passport_number,
        demo_mode=data.demo_mode,
        status="Active",
        risk_level="PENDING"
    )
    db.add(new_case)
    db.commit()
    db.refresh(new_case)
    
    # Audit log
    audit = AuditLog(
        case_id=new_case.id,
        officer_name="Officer Elena Rostova",
        action="CASE_CREATED",
        result="SUCCESS",
        details={"case_number": case_num, "demo_mode": data.demo_mode}
    )
    db.add(audit)
    db.commit()
    
    return {
        "id": new_case.id,
        "case_number": new_case.case_number,
        "traveller_name": new_case.traveller_name,
        "status": new_case.status,
        "demo_mode": new_case.demo_mode,
        "created_at": new_case.created_at.isoformat()
    }

@router.get("")
def list_cases(db: Session = Depends(get_db)):
    cases = db.query(Case).order_by(Case.created_at.desc()).limit(50).all()
    results = []
    for c in cases:
        results.append({
            "id": c.id,
            "case_number": c.case_number,
            "traveller": c.traveller_name,
            "document": c.passport_number,
            "risk": f"{c.risk_score} / 100",
            "risk_level": c.risk_level,
            "status": c.status,
            "demo_mode": c.demo_mode,
            "time": c.created_at.strftime("%H:%M:%S")
        })
    return results

@router.get("/metrics")
def get_dashboard_metrics(db: Session = Depends(get_db)):
    total = db.query(Case).count()
    active = db.query(Case).filter(Case.status == "Active").count()
    completed = db.query(Case).filter(Case.status == "Completed").count()
    flagged = db.query(Case).filter(Case.status == "Flagged").count()
    pending = db.query(Case).filter(Case.status == "Pending Review").count()
    
    return {
        "active_cases": active,
        "completed": completed,
        "flagged": flagged,
        "pending_review": pending,
        "total": total
    }

@router.get("/{case_id}")
def get_case_details(case_id: str, db: Session = Depends(get_db)):
    case = db.query(Case).filter(Case.id == case_id).first()
    if not case:
        raise HTTPException(status_code=404, detail="Case not found")
        
    documents = [
        {
            "id": d.id,
            "doc_type": d.doc_type,
            "filename": d.original_filename,
            "file_size": d.file_size,
            "created_at": d.created_at.isoformat()
        }
        for d in case.documents
    ]
    
    decisions = [
        {
            "id": dec.id,
            "decision": dec.decision,
            "officer_name": dec.officer_name,
            "comments": dec.comments,
            "created_at": dec.created_at.isoformat()
        }
        for dec in case.officer_decisions
    ]
    
    return {
        "id": case.id,
        "case_number": case.case_number,
        "traveller_name": case.traveller_name,
        "nationality": case.nationality,
        "passport_number": case.passport_number,
        "dob": case.dob,
        "gender": case.gender,
        "status": case.status,
        "risk_score": case.risk_score,
        "risk_level": case.risk_level,
        "demo_mode": case.demo_mode,
        "documents": documents,
        "decisions": decisions,
        "created_at": case.created_at.isoformat()
    }

@router.post("/{case_id}/decision")
def submit_officer_decision(case_id: str, data: DecisionSubmit, db: Session = Depends(get_db)):
    case = db.query(Case).filter(Case.id == case_id).first()
    if not case:
        raise HTTPException(status_code=404, detail="Case not found")
        
    decision_map = {
        "APPROVE": "Completed",
        "FLAG FOR REVIEW": "Flagged",
        "REJECT": "Completed"
    }
    
    case.status = decision_map.get(data.decision, "Completed")
    
    officer_dec = OfficerDecision(
        case_id=case.id,
        officer_id="demo-officer-id",
        officer_name="Officer Elena Rostova",
        decision=data.decision,
        comments=data.comments
    )
    db.add(officer_dec)
    
    # Audit trail
    audit = AuditLog(
        case_id=case.id,
        officer_name="Officer Elena Rostova",
        action="OFFICER_DECISION_SUBMITTED",
        result=data.decision,
        details={"decision": data.decision, "comments": data.comments}
    )
    db.add(audit)
    db.commit()
    
    return {
        "status": "SUCCESS",
        "decision": data.decision,
        "case_status": case.status,
        "comments": data.comments
    }

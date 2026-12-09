from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import AuditLog, Case

router = APIRouter(prefix="/api/audit", tags=["Audit Trail"])

@router.get("/{case_id}")
def get_audit_trail(case_id: str, db: Session = Depends(get_db)):
    case = db.query(Case).filter(Case.id == case_id).first()
    if not case:
        raise HTTPException(status_code=404, detail="Case not found")
        
    logs = db.query(AuditLog).filter(AuditLog.case_id == case_id).order_by(AuditLog.timestamp.asc()).all()
    
    return [
        {
            "id": log.id,
            "case_id": log.case_id,
            "timestamp": log.timestamp.strftime("%Y-%m-%d %H:%M:%S UTC"),
            "officer": log.officer_name,
            "action": log.action,
            "result": log.result,
            "details": log.details
        }
        for log in logs
    ]

@router.get("")
def get_all_recent_audit_logs(limit: int = 50, db: Session = Depends(get_db)):
    logs = db.query(AuditLog).order_by(AuditLog.timestamp.desc()).limit(limit).all()
    return [
        {
            "id": log.id,
            "case_id": log.case_id,
            "timestamp": log.timestamp.strftime("%Y-%m-%d %H:%M:%S UTC"),
            "officer": log.officer_name,
            "action": log.action,
            "result": log.result,
            "details": log.details
        }
        for log in logs
    ]

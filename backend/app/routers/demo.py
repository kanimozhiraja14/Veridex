import shutil
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.config import settings
from app.database import get_db
from app.models import Case, Document, AuditLog
from app.services.ocr_mrz import run_document_ocr_pipeline
from app.services.forensics import analyze_document_forensics
from app.services.face_service import verify_face_biometrics
from app.services.cross_check import run_cross_document_comparison
from app.services.risk_engine import compute_explainable_risk

router = APIRouter(prefix="/api/demo", tags=["Booth Demo Utilities"])

class BoothRunRequest(BaseModel):
    mode: str = "verified" # "verified" or "suspicious"

@router.get("/samples")
def get_sample_assets():
    """Returns availability and URLs of the pre-loaded synthetic demonstration assets."""
    assets = {
        "verified_case": {
            "name": "Alexander Marcus Vance (Verified Case)",
            "passport_asset": "case1_passport",
            "visa_asset": "case1_visa",
            "id_asset": "case1_id",
            "live_face_asset": "case1_live_face",
            "passport_preview": "/demo_assets/case1_passport.jpg",
            "visa_preview": "/demo_assets/case1_visa.jpg",
            "id_preview": "/demo_assets/case1_id.jpg",
            "live_face_preview": "/demo_assets/case1_live_face.jpg"
        },
        "suspicious_case": {
            "name": "Viktor Konstantin Petrov (Suspicious Case)",
            "passport_asset": "case2_passport",
            "visa_asset": "case2_visa",
            "id_asset": "case2_id",
            "live_face_asset": "case2_live_face",
            "passport_preview": "/demo_assets/case2_passport.jpg",
            "visa_preview": "/demo_assets/case2_visa.jpg",
            "id_preview": "/demo_assets/case2_id.jpg",
            "live_face_preview": "/demo_assets/case2_live_face.jpg"
        }
    }
    return assets

@router.post("/booth-run")
def execute_booth_demo_run(data: BoothRunRequest, db: Session = Depends(get_db)):
    """
    Executes end-to-end booth demonstration sequence for the selected mode,
    recording full audit trail and returning all 15 stages.
    """
    is_suspicious = (data.mode.lower() == "suspicious")
    person_name = "VIKTOR KONSTANTIN PETROV" if is_suspicious else "ALEXANDER MARCUS VANCE"
    nat = "ELB" if is_suspicious else "GBR"
    pass_no = "774192834" if is_suspicious else "982736412"
    
    # 1. Create Verification Case
    case_num = f"VX-DEMO-{'SUSP' if is_suspicious else 'VERI'}-{hash(person_name) % 10000:04d}"
    case = db.query(Case).filter(Case.case_number == case_num).first()
    if not case:
        case = Case(
            case_number=case_num,
            traveller_name=person_name,
            nationality=nat,
            passport_number=pass_no,
            demo_mode="suspicious" if is_suspicious else "verified",
            status="Active"
        )
        db.add(case)
        db.commit()
        db.refresh(case)
    
    # Copy documents
    prefix = "case2" if is_suspicious else "case1"
    passport_src = settings.DEMO_ASSETS_DIR / f"{prefix}_passport.jpg"
    passport_dst = settings.UPLOAD_DIR / f"{case.id}_passport.jpg"
    shutil.copy(str(passport_src), str(passport_dst))
    
    doc = db.query(Document).filter(Document.case_id == case.id, Document.doc_type == "Passport").first()
    if not doc:
        doc = Document(
            case_id=case.id,
            doc_type="Passport",
            file_path=str(passport_dst),
            original_filename=f"{prefix}_passport.jpg",
            is_demo_document=True
        )
        db.add(doc)
        db.commit()
        db.refresh(doc)
        
    # OCR
    ocr_res = run_document_ocr_pipeline(str(passport_dst), "Passport")
    
    # Forensics
    forensic_res = analyze_document_forensics(str(passport_dst), is_suspicious_case=is_suspicious)
    
    # Face Biometrics
    face_src = settings.DEMO_ASSETS_DIR / f"{prefix}_live_face.jpg"
    face_dst = settings.UPLOAD_DIR / f"{case.id}_live_face.jpg"
    shutil.copy(str(face_src), str(face_dst))
    face_res = verify_face_biometrics(str(passport_dst), str(face_dst), is_suspicious_case=is_suspicious)
    
    # Cross Check
    cross_res = run_cross_document_comparison({"traveller_name": person_name}, is_suspicious=is_suspicious)
    
    # Risk
    risk_res = compute_explainable_risk(
        doc_validation_status="WARNING" if is_suspicious else "PASS",
        forensics_status=forensic_res["overall_status"],
        face_status=face_res["match_status"],
        cross_check_status=cross_res["overall_status"],
        is_suspicious_demo=is_suspicious
    )
    
    case.risk_score = risk_res["overall_score"]
    case.risk_level = risk_res["risk_level"]
    case.status = "Flagged" if is_suspicious else "Completed"
    db.commit()
    
    return {
        "case_id": case.id,
        "case_number": case.case_number,
        "mode": data.mode,
        "traveller_name": person_name,
        "passport_doc_id": doc.id,
        "ocr_result": ocr_res,
        "forensic_result": forensic_res,
        "face_result": face_res,
        "cross_check_result": cross_res,
        "risk_result": risk_res,
        "recommended_decision": "FLAG FOR REVIEW" if is_suspicious else "APPROVE"
    }

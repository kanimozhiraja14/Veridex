import os
import base64
import shutil
from pathlib import Path
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from app.config import settings
from app.database import get_db
from app.models import Case, Document, FaceVerification, AuditLog
from app.services.face_service import verify_face_biometrics

router = APIRouter(prefix="/api/face", tags=["Face Biometrics"])

@router.post("/verify")
async def verify_face(
    case_id: str = Form(...),
    live_image: Optional[UploadFile] = File(None),
    live_image_base64: Optional[str] = Form(None),
    use_preset: Optional[str] = Form(None),
    db: Session = Depends(get_db)
):
    case = db.query(Case).filter(Case.id == case_id).first()
    if not case:
        raise HTTPException(status_code=404, detail="Case not found")
        
    # Find passport document for reference photo
    doc = db.query(Document).filter(Document.case_id == case_id, Document.doc_type == "Passport").first()
    if not doc:
        # Fallback to any document
        doc = db.query(Document).filter(Document.case_id == case_id).first()
        
    doc_path = doc.file_path if doc else str(settings.DEMO_ASSETS_DIR / "case1_passport.jpg")
    
    # Save live face image
    live_filename = f"{case_id}_live_capture.jpg"
    live_path = settings.UPLOAD_DIR / live_filename
    
    if live_image_base64 and len(live_image_base64) > 100:
        # Browser webcam snapshot sent as data URL
        header_data = live_image_base64.split(",")
        base64_str = header_data[1] if len(header_data) > 1 else header_data[0]
        img_bytes = base64.b64decode(base64_str)
        with open(live_path, "wb") as f:
            f.write(img_bytes)
    elif use_preset:
        preset_file = settings.DEMO_ASSETS_DIR / f"{use_preset}.jpg"
        if not preset_file.exists():
            preset_file = settings.DEMO_ASSETS_DIR / use_preset
        if preset_file.exists():
            shutil.copy(str(preset_file), str(live_path))
    elif live_image:
        with open(live_path, "wb") as buffer:
            shutil.copyfileobj(live_image.file, buffer)
    else:
        # Default live face fallback from assets
        default_preset = "case2_live_face.jpg" if case.demo_mode == "suspicious" else "case1_live_face.jpg"
        shutil.copy(str(settings.DEMO_ASSETS_DIR / default_preset), str(live_path))
        
    is_suspicious = (case.demo_mode == "suspicious")
    result = verify_face_biometrics(doc_path, str(live_path), is_suspicious_case=is_suspicious)
    
    face_rec = FaceVerification(
        case_id=case_id,
        doc_photo_path=doc_path,
        live_photo_path=str(live_path),
        similarity_score=result["similarity_score"],
        liveness_status=result["liveness_status"],
        quality_score=result["quality_score"],
        match_status=result["match_status"],
        face_count=result["face_count"],
        is_demo_fallback=result["is_demo_fallback"],
        notes=result.get("notes")
    )
    db.add(face_rec)
    
    # Audit trail
    audit = AuditLog(
        case_id=case_id,
        officer_name="Officer Elena Rostova",
        action="FACE_VERIFICATION_COMPLETED",
        result=result["match_status"],
        details={"similarity": result["similarity_score"], "liveness": result["liveness_status"], "engine": result["engine_label"]}
    )
    db.add(audit)
    db.commit()
    
    return {
        "status": "SUCCESS",
        "similarity_score": result["similarity_score"],
        "liveness_status": result["liveness_status"],
        "quality_score": result["quality_score"],
        "match_status": result["match_status"],
        "face_count": result["face_count"],
        "is_demo_fallback": result["is_demo_fallback"],
        "engine_label": result["engine_label"],
        "notes": result.get("notes")
    }

import uuid
from datetime import datetime
from sqlalchemy import Column, String, Integer, Float, Boolean, DateTime, ForeignKey, Text, JSON
from sqlalchemy.orm import relationship
from app.database import Base

def generate_uuid():
    return str(uuid.uuid4())

class User(Base):
    __tablename__ = "users"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    username = Column(String(50), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    full_name = Column(String(100), nullable=False)
    role = Column(String(50), default="Officer")
    badge_number = Column(String(50), default="VX-8842")
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class Case(Base):
    __tablename__ = "cases"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    case_number = Column(String(50), unique=True, index=True, nullable=False)
    traveller_name = Column(String(100), default="Unknown")
    nationality = Column(String(50), default="Unknown")
    passport_number = Column(String(50), default="Unknown")
    dob = Column(String(50), default="Unknown")
    gender = Column(String(20), default="Unknown")
    status = Column(String(50), default="Active")  # Active, Completed, Flagged, Pending Review
    risk_score = Column(Integer, default=0)
    risk_level = Column(String(20), default="PENDING")  # LOW, MEDIUM, HIGH, PENDING
    demo_mode = Column(String(50), default="custom")   # verified, suspicious, custom
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    documents = relationship("Document", back_populates="case", cascade="all, delete-orphan")
    face_verifications = relationship("FaceVerification", back_populates="case", cascade="all, delete-orphan")
    cross_checks = relationship("CrossDocumentCheck", back_populates="case", cascade="all, delete-orphan")
    risk_assessments = relationship("RiskAssessment", back_populates="case", cascade="all, delete-orphan")
    officer_decisions = relationship("OfficerDecision", back_populates="case", cascade="all, delete-orphan")
    audit_logs = relationship("AuditLog", back_populates="case", cascade="all, delete-orphan")

class Document(Base):
    __tablename__ = "documents"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    case_id = Column(String(36), ForeignKey("cases.id"), nullable=False)
    doc_type = Column(String(50), nullable=False)  # Passport, Visa, ID
    file_path = Column(String(255), nullable=False)
    original_filename = Column(String(255), nullable=False)
    file_size = Column(Integer, default=0)
    mime_type = Column(String(50), default="image/jpeg")
    is_demo_document = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    case = relationship("Case", back_populates="documents")
    fields = relationship("DocumentField", back_populates="document", cascade="all, delete-orphan")
    forensic_results = relationship("ForensicResult", back_populates="document", cascade="all, delete-orphan")

class DocumentField(Base):
    __tablename__ = "document_fields"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    document_id = Column(String(36), ForeignKey("documents.id"), nullable=False)
    field_name = Column(String(100), nullable=False)
    field_value = Column(String(255), nullable=True)
    confidence = Column(Float, default=1.0)
    is_valid = Column(Boolean, default=True)
    validation_message = Column(String(255), nullable=True)
    is_demo_data = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    document = relationship("Document", back_populates="fields")

class ForensicResult(Base):
    __tablename__ = "forensic_results"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    document_id = Column(String(36), ForeignKey("documents.id"), nullable=False)
    overall_status = Column(String(50), default="CLEAR")  # CLEAR, REVIEW REQUIRED
    quality_score = Column(Float, default=95.0)
    compression_score = Column(Float, default=92.0)
    ela_score = Column(Float, default=90.0)
    photo_tamper_score = Column(Float, default=96.0)
    tamper_detected = Column(Boolean, default=False)
    findings = Column(JSON, default=list)
    heatmap_path = Column(String(255), nullable=True)
    is_demo_fallback = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    document = relationship("Document", back_populates="forensic_results")

class FaceVerification(Base):
    __tablename__ = "face_verifications"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    case_id = Column(String(36), ForeignKey("cases.id"), nullable=False)
    doc_photo_path = Column(String(255), nullable=True)
    live_photo_path = Column(String(255), nullable=True)
    similarity_score = Column(Float, default=0.0)
    liveness_status = Column(String(50), default="REAL")  # REAL, SUSPICIOUS, UNVERIFIED
    quality_score = Column(Float, default=95.0)
    match_status = Column(String(50), default="MATCH")  # MATCH, REVIEW, MISMATCH
    face_count = Column(Integer, default=1)
    is_demo_fallback = Column(Boolean, default=False)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    case = relationship("Case", back_populates="face_verifications")

class CrossDocumentCheck(Base):
    __tablename__ = "cross_document_checks"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    case_id = Column(String(36), ForeignKey("cases.id"), nullable=False)
    overall_status = Column(String(50), default="CONSISTENT")  # CONSISTENT, MISMATCH
    comparison_matrix = Column(JSON, default=dict)
    mismatched_fields = Column(JSON, default=list)
    is_demo_fallback = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    case = relationship("Case", back_populates="cross_checks")

class RiskAssessment(Base):
    __tablename__ = "risk_assessments"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    case_id = Column(String(36), ForeignKey("cases.id"), nullable=False)
    overall_score = Column(Integer, default=10)
    risk_level = Column(String(50), default="LOW")  # LOW, MEDIUM, HIGH
    factors = Column(JSON, default=list)
    evidence_breakdown = Column(JSON, default=dict)
    recommendations = Column(JSON, default=list)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    case = relationship("Case", back_populates="risk_assessments")

class OfficerDecision(Base):
    __tablename__ = "officer_decisions"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    case_id = Column(String(36), ForeignKey("cases.id"), nullable=False)
    officer_id = Column(String(36), nullable=False)
    officer_name = Column(String(100), nullable=False)
    decision = Column(String(50), nullable=False)  # APPROVE, FLAG FOR REVIEW, REJECT
    comments = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    case = relationship("Case", back_populates="officer_decisions")

class AuditLog(Base):
    __tablename__ = "audit_logs"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    case_id = Column(String(36), ForeignKey("cases.id"), nullable=True)
    officer_name = Column(String(100), nullable=False)
    action = Column(String(100), nullable=False)
    result = Column(String(100), nullable=False)
    details = Column(JSON, default=dict)
    timestamp = Column(DateTime, default=datetime.utcnow)
    
    case = relationship("Case", back_populates="audit_logs")

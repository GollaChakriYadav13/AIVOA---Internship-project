import json
from sqlalchemy.orm import Session
from sqlalchemy import func
from . import models, schemas

def get_complaint(db: Session, complaint_id: int):
    return db.query(models.Complaint).filter(models.Complaint.id == complaint_id).first()

def get_complaints(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Complaint).order_by(models.Complaint.created_at.desc()).offset(skip).limit(limit).all()

def create_complaint(db: Session, complaint_in: schemas.ComplaintCreate):
    # 1. Create Complaint
    db_complaint = models.Complaint(
        complaint_source=complaint_in.complaint_source,
        customer_name=complaint_in.customer_name,
        product_name=complaint_in.product_name,
        product_strength=complaint_in.product_strength,
        batch_number=complaint_in.batch_number,
        affected_quantity=complaint_in.affected_quantity,
        manufacturing_date=complaint_in.manufacturing_date,
        expiry_date=complaint_in.expiry_date,
        facility_location=complaint_in.facility_location,
        material_status=complaint_in.material_status,
        complaint_category=complaint_in.complaint_category,
        description=complaint_in.description,
        severity=complaint_in.severity,
        suggested_next_action=complaint_in.suggested_next_action,
        initial_risk_assessment=complaint_in.initial_risk_assessment,
        priority=complaint_in.priority,
        status=complaint_in.status
    )
    db.add(db_complaint)
    db.commit()
    db.refresh(db_complaint)

    # 2. Create Risk Assessment if provided
    if complaint_in.risk_assessment:
        ra = complaint_in.risk_assessment
        db_ra = models.RiskAssessment(
            complaint_id=db_complaint.id,
            completeness_status=ra.completeness_status,
            risk_classification=ra.risk_classification,
            risk_reasoning=ra.risk_reasoning,
            root_cause_recommendation=ra.root_cause_recommendation,
            capa_recommendation=ra.capa_recommendation,
            duplicate_status=ra.duplicate_status
        )
        db.add(db_ra)
        db.commit()
        db.refresh(db_complaint)

    return db_complaint

def create_chat_message(db: Session, complaint_id: int, sender: str, message: str):
    db_msg = models.ChatMessage(
        complaint_id=complaint_id,
        sender=sender,
        message=message
    )
    db.add(db_msg)
    db.commit()
    db.refresh(db_msg)
    return db_msg

def get_chat_history(db: Session, complaint_id: int):
    return db.query(models.ChatMessage).filter(models.ChatMessage.complaint_id == complaint_id).order_by(models.ChatMessage.created_at.asc()).all()

def get_statistics(db: Session):
    total = db.query(models.Complaint).count()
    
    # Severity breakdown
    severity_counts = db.query(
        models.Complaint.severity, func.count(models.Complaint.id)
    ).group_by(models.Complaint.severity).all()
    
    # Priority breakdown
    priority_counts = db.query(
        models.Complaint.priority, func.count(models.Complaint.id)
    ).group_by(models.Complaint.priority).all()
    
    # Category breakdown (for defect analysis type representation)
    category_counts = db.query(
        models.Complaint.complaint_category, func.count(models.Complaint.id)
    ).group_by(models.Complaint.complaint_category).all()

    # Product breakdown
    product_counts = db.query(
        models.Complaint.product_name, func.count(models.Complaint.id)
    ).group_by(models.Complaint.product_name).all()

    return {
        "total_complaints": total,
        "severity": {str(s or "Unknown"): count for s, count in severity_counts},
        "priority": {str(p or "Unknown"): count for p, count in priority_counts},
        "complaint_type": {str(c or "Unknown"): count for c, count in category_counts},
        "product_name": {str(pr or "Unknown"): count for pr, count in product_counts}
    }

def update_complaint(db: Session, db_complaint: models.Complaint, updates: dict, risk_updates: dict = None):
    # Update fields in models.Complaint
    for key, value in updates.items():
        if hasattr(db_complaint, key):
            setattr(db_complaint, key, value)
            
    # Update associated risk assessment if provided
    if risk_updates and db_complaint.risk_assessment:
        ra = db_complaint.risk_assessment
        for key, value in risk_updates.items():
            if hasattr(ra, key):
                setattr(ra, key, value)
                
    db.commit()
    db.refresh(db_complaint)
    return db_complaint

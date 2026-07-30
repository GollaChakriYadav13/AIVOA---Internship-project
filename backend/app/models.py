import datetime
from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from .database import Base

class Complaint(Base):
    __tablename__ = "complaints"

    id = Column(Integer, primary_key=True, index=True)
    
    # 1. ORIGIN & CUSTOMER DETAILS
    complaint_source = Column(String(100), nullable=True)
    customer_name = Column(String(200), nullable=True)

    # 2. PRODUCT & BATCH IDENTIFICATION
    product_name = Column(String(200), nullable=True)
    product_strength = Column(String(100), nullable=True)
    batch_number = Column(String(100), nullable=True)
    affected_quantity = Column(String(100), nullable=True)
    manufacturing_date = Column(String(100), nullable=True)
    expiry_date = Column(String(100), nullable=True)

    # 3. FACILITY & MATERIAL IMPACT
    facility_location = Column(String(200), nullable=True)
    material_status = Column(String(200), nullable=True)

    # 4. DEFECT ANALYSIS
    complaint_category = Column(String(200), nullable=True)
    description = Column(Text, nullable=True)

    # AI COPILOT RISK ASSESSMENT CARD
    severity = Column(String(100), default="Awaiting AI extraction...")
    suggested_next_action = Column(String(200), default="Awaiting AI extraction...")
    initial_risk_assessment = Column(Text, default="Awaiting AI extraction...")
    
    # Metadata
    priority = Column(String(100), default="Awaiting AI extraction...")
    status = Column(String(50), default="Ready to Commit")
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    # Relationships
    risk_assessment = relationship("RiskAssessment", back_populates="complaint", uselist=False, cascade="all, delete-orphan")
    chat_messages = relationship("ChatMessage", back_populates="complaint", cascade="all, delete-orphan")


class RiskAssessment(Base):
    __tablename__ = "risk_assessments"

    id = Column(Integer, primary_key=True, index=True)
    complaint_id = Column(Integer, ForeignKey("complaints.id"), unique=True)
    
    completeness_status = Column(Text, nullable=True)  # JSON string
    risk_classification = Column(String(50), nullable=True)
    risk_reasoning = Column(Text, nullable=True)
    root_cause_recommendation = Column(Text, nullable=True)
    capa_recommendation = Column(Text, nullable=True)
    duplicate_status = Column(Text, nullable=True)

    complaint = relationship("Complaint", back_populates="risk_assessment")


class ChatMessage(Base):
    __tablename__ = "chat_messages"

    id = Column(Integer, primary_key=True, index=True)
    complaint_id = Column(Integer, ForeignKey("complaints.id"))
    sender = Column(String(50))  # "user" or "assistant"
    message = Column(Text)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    complaint = relationship("Complaint", back_populates="chat_messages")

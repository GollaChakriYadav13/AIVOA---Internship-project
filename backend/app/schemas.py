from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from datetime import datetime

# Chat Message schemas
class ChatMessageBase(BaseModel):
    sender: str
    message: str

class ChatMessageCreate(ChatMessageBase):
    pass

class ChatMessageResponse(ChatMessageBase):
    id: int
    complaint_id: int
    created_at: datetime

    class Config:
        from_attributes = True


# Risk Assessment schemas
class RiskAssessmentBase(BaseModel):
    completeness_status: Optional[str] = None
    risk_classification: Optional[str] = None
    risk_reasoning: Optional[str] = None
    root_cause_recommendation: Optional[str] = None
    capa_recommendation: Optional[str] = None
    duplicate_status: Optional[str] = None

class RiskAssessmentCreate(RiskAssessmentBase):
    pass

class RiskAssessmentResponse(RiskAssessmentBase):
    id: int
    complaint_id: int

    class Config:
        from_attributes = True


# Complaint schemas
class ComplaintBase(BaseModel):
    complaint_source: Optional[str] = None
    customer_name: Optional[str] = None
    product_name: Optional[str] = None
    product_strength: Optional[str] = None
    batch_number: Optional[str] = None
    affected_quantity: Optional[str] = None
    manufacturing_date: Optional[str] = None
    expiry_date: Optional[str] = None
    facility_location: Optional[str] = None
    material_status: Optional[str] = None
    complaint_category: Optional[str] = None
    description: Optional[str] = None
    severity: Optional[str] = "Awaiting AI extraction..."
    suggested_next_action: Optional[str] = "Awaiting AI extraction..."
    initial_risk_assessment: Optional[str] = "Awaiting AI extraction..."
    priority: Optional[str] = "Awaiting AI extraction..."
    status: Optional[str] = "Ready to Commit"

class ComplaintCreate(ComplaintBase):
    risk_assessment: Optional[RiskAssessmentBase] = None

class ComplaintUpdate(ComplaintBase):
    pass

class ComplaintResponse(ComplaintBase):
    id: int
    created_at: datetime
    risk_assessment: Optional[RiskAssessmentResponse] = None

    class Config:
        from_attributes = True


# AI Extraction response schema
class ExtractionResponse(BaseModel):
    extracted_fields: Dict[str, Any]
    risk_assessment: Dict[str, Any]

# Chat schemas
class ChatRequest(BaseModel):
    complaint_id: Optional[int] = None
    message: str
    chat_history: Optional[List[Dict[str, str]]] = []
    current_extracted_fields: Optional[Dict[str, Any]] = None

class ChatResponse(BaseModel):
    reply: str
    chat_history: List[Dict[str, str]]
    extracted_fields: Optional[Dict[str, Any]] = None
    risk_assessment: Optional[Dict[str, Any]] = None

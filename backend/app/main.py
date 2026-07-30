import os
import shutil
import tempfile
import re
from typing import Optional, List, Dict, Any
from fastapi import FastAPI, Depends, HTTPException, UploadFile, File, Form, Header
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from .database import engine, Base, get_db, SessionLocal
from . import models, schemas, crud
from .agents.parser import parse_document
from .agents.graph import compiled_graph, run_chat_assistant

# Initialize Database tables
Base.metadata.create_all(bind=engine)

# Helper function to seed initial data
def seed_database():
    db = SessionLocal()
    try:
        if db.query(models.Complaint).count() == 0:
            print("QMS database is empty. Seeding initial historical complaints...")
            
            # Complaint 1: Sterile Contamination (Critical)
            c1 = models.Complaint(
                complaint_source="Email",
                customer_name="City General Hospital Pharmacy",
                product_name="Paracetamol IV Infusion",
                product_strength="10mg/ml (100ml)",
                batch_number="B20491",
                affected_quantity="150 vials",
                manufacturing_date="March 2026",
                expiry_date="February 2028",
                facility_location="Filling Line #3",
                material_status="Quarantined",
                complaint_category="Sterile Contamination",
                description="Urgent: Visible black particulate matter resembling rubber shavings floating inside two intact glass bottles. Quarantined 150 vials.",
                severity="Critical",
                suggested_next_action="Quarantine Batch & Review Sterile Filtration Logs",
                initial_risk_assessment="Foreign particulate or micro-biological contamination risk inside sterile product vials. Direct cGMP deviation.",
                priority="High",
                status="Ready to Commit"
            )
            db.add(c1)
            db.commit()
            db.refresh(c1)
            
            ra1 = models.RiskAssessment(
                complaint_id=c1.id,
                completeness_status='{"product_name": true, "batch_number": true, "description": true, "customer_name": true}',
                risk_classification="High",
                risk_reasoning="A sterile parenteral product containing visible particulate contamination poses a severe patient health hazard (embolism, tissue damage, or systemic inflammatory response). This represents a direct violation of USP <788> standards.",
                root_cause_recommendation="- Particulate introduction from capping machine friction\n- Integrity failure in sterile product line filters\n- Degradation of vial rubber stoppers under autoclave temperatures",
                capa_recommendation="- Quarantine the entire batch B20491 in warehouse inventory.\n- Inspect retain samples from the same batch under polarized light.\n- Audit cleanroom particulate monitoring records for March 12.",
                duplicate_status="No identical batch issues reported in the last 6 months."
            )
            db.add(ra1)
            
            # Complaint 2: Blister Sealing Defect (Major)
            c2 = models.Complaint(
                complaint_source="Email",
                customer_name="MediPharm Supplies Ltd",
                product_name="Amoxicillin Capsules",
                product_strength="500 mg",
                batch_number="L88321",
                affected_quantity="5 boxes (50 blisters)",
                manufacturing_date="March 2026",
                expiry_date="February 2028",
                facility_location="Production Line #1",
                material_status="Quarantined",
                complaint_category="Packaging Seal Leak",
                description="Receiving checks showed incomplete heat sealing on aluminum foil backings. Blisters were partially open exposing the drug capsules to air and humidity.",
                severity="Major",
                suggested_next_action="Route to QA Investigation & Issue Replacement",
                initial_risk_assessment="Potential moisture ingress or primary packaging seal failure leading to packaging compromise.",
                priority="Medium",
                status="Ready to Commit"
            )
            db.add(c2)
            db.commit()
            db.refresh(c2)
            
            ra2 = models.RiskAssessment(
                complaint_id=c2.id,
                completeness_status='{"product_name": true, "batch_number": true, "description": true, "customer_name": true}',
                risk_classification="Medium",
                risk_reasoning="Incomplete sealing compromises the barrier protection of the blister, leading to potential moisture ingress and chemical degradation of the antibiotic (Amoxicillin) before its expiration date. However, no immediate safety event has occurred.",
                root_cause_recommendation="- Temperature fluctuation on the rotary blister packaging grid\n- Improper roller pressure adjustments during packaging startup\n- Foil thickness variations from the packaging material supplier",
                capa_recommendation="- Check sealing roller temperatures and pressure logs from November 20.\n- Recalibrate thermal sensors on blister line #3.\n- Audit blister foil supplier thickness certificate of analysis (CoA).",
                duplicate_status="No identical batch issues reported in the last 6 months."
            )
            db.add(ra2)

            db.commit()
            print("Database successfully seeded with new complaint parameters!")
    except Exception as e:
        db.rollback()
        print(f"Error seeding database: {e}")
    finally:
        db.close()

seed_database()

app = FastAPI(title="AI-Powered Customer Complaint Management API", version="1.0.0")

# Enable CORS for the React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "AIVOA Customer Complaint Management API is running."}

@app.post("/api/extract", response_model=schemas.ExtractionResponse)
async def extract_complaint(
    text: Optional[str] = Form(None),
    file: Optional[UploadFile] = File(None),
    x_groq_key: Optional[str] = Header(None),
    db: Session = Depends(get_db)
):
    """
    Accepts pasted complaint text or an uploaded file.
    Runs the LangGraph workflow to extract key details and assess risk.
    """
    complaint_text = ""
    
    if file:
        suffix = os.path.splitext(file.filename)[1]
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as temp:
            shutil.copyfileobj(file.file, temp)
            temp_path = temp.name
        
        try:
            complaint_text = parse_document(temp_path)
        except Exception as e:
            os.unlink(temp_path)
            raise HTTPException(status_code=400, detail=f"Failed to parse document: {str(e)}")
        finally:
            if os.path.exists(temp_path):
                os.unlink(temp_path)
    elif text:
        complaint_text = text
    else:
        raise HTTPException(status_code=400, detail="Either text or file must be provided.")

    if not complaint_text.strip():
         raise HTTPException(status_code=400, detail="The provided complaint content is empty.")

    # 1. DB search for potential duplicates
    db_duplicates_context = None
    
    batch_pattern = r"(?:batch|lot|lot\s*number|batch\s*no|batch\s*number|lot\s*no)\s*[:#\s-]*\s*([a-zA-Z0-9\-]+)"
    match = re.search(batch_pattern, complaint_text, re.IGNORECASE)
    batch_val = match.group(1).strip() if match else None
    
    if not batch_val:
        match2 = re.search(r"\b[A-Z0-9]{5,10}\b", complaint_text)
        if match2:
            batch_val = match2.group(0)

    if batch_val:
        dup_complaints = db.query(models.Complaint).filter(models.Complaint.batch_number == batch_val).all()
        if dup_complaints:
            count = len(dup_complaints)
            db_duplicates_context = (
                f"Warning: Batch '{batch_val}' has {count} other active complaint(s) logged in the database. "
                f"Dates logged: {', '.join([c.created_at.strftime('%Y-%m-%d') for c in dup_complaints])}. "
                "This indicates a potential recurring manufacturing or packing quality issue."
            )

    # 2. Run LangGraph Graph Flow
    initial_state = {
        "raw_text": complaint_text,
        "groq_api_key": x_groq_key,
        "db_duplicates_context": db_duplicates_context,
        "extracted_fields": {},
        "completeness_status": {},
        "risk_assessment": {},
        "chat_history": [],
        "next_node": ""
    }
    
    try:
        final_state = compiled_graph.invoke(initial_state)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Agent workflow execution failed: {str(e)}")

    extracted = final_state.get("extracted_fields", {})
    if not extracted.get("description"):
        extracted["description"] = complaint_text

    # Extract initial severity, action & risk reasoning from risk assessment back into fields dict
    risk_data = final_state.get("risk_assessment", {})
    extracted["severity"] = risk_data.get("severity", "Awaiting AI extraction...")
    extracted["suggested_next_action"] = risk_data.get("suggested_next_action", "Awaiting AI extraction...")
    extracted["initial_risk_assessment"] = risk_data.get("initial_risk_assessment", "Awaiting AI extraction...")
    extracted["priority"] = risk_data.get("priority", "Awaiting AI extraction...")

    return {
        "extracted_fields": extracted,
        "risk_assessment": risk_data
    }

@app.post("/api/complaints", response_model=schemas.ComplaintResponse)
def create_complaint(
    complaint: schemas.ComplaintCreate,
    db: Session = Depends(get_db)
):
    """
    Saves a finalized complaint and its risk assessment into the database.
    """
    try:
        return crud.create_complaint(db, complaint)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database save operation failed: {str(e)}")

@app.get("/api/complaints", response_model=List[schemas.ComplaintResponse])
def read_complaints(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """
    Lists all logged complaints.
    """
    return crud.get_complaints(db, skip=skip, limit=limit)

@app.get("/api/complaints/{complaint_id}", response_model=schemas.ComplaintResponse)
def read_complaint(
    complaint_id: int,
    db: Session = Depends(get_db)
):
    """
    Retrieves details of a specific complaint.
    """
    db_complaint = crud.get_complaint(db, complaint_id)
    if not db_complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")
    return db_complaint

@app.post("/api/chat", response_model=schemas.ChatResponse)
def chat_with_copilot(
    chat_req: schemas.ChatRequest,
    x_groq_key: Optional[str] = Header(None),
    db: Session = Depends(get_db)
):
    """
    Interact conversationally with the complaint assistant.
    If complaint_id is provided, chat messages are saved to the database.
    """
    complaint_data = {}
    risk_data = {}
    db_complaint = None
    
    if chat_req.complaint_id:
        db_complaint = crud.get_complaint(db, chat_req.complaint_id)
        if not db_complaint:
            raise HTTPException(status_code=404, detail="Complaint not found")
        
        complaint_data = {
            "product_name": db_complaint.product_name,
            "product_strength": db_complaint.product_strength,
            "batch_number": db_complaint.batch_number,
            "affected_quantity": db_complaint.affected_quantity,
            "manufacturing_date": db_complaint.manufacturing_date,
            "expiry_date": db_complaint.expiry_date,
            "facility_location": db_complaint.facility_location,
            "material_status": db_complaint.material_status,
            "complaint_source": db_complaint.complaint_source,
            "complaint_category": db_complaint.complaint_category,
            "description": db_complaint.description,
            "severity": db_complaint.severity,
            "suggested_next_action": db_complaint.suggested_next_action,
            "initial_risk_assessment": db_complaint.initial_risk_assessment,
            "priority": db_complaint.priority,
        }
        
        if db_complaint.risk_assessment:
            ra = db_complaint.risk_assessment
            risk_data = {
                "completeness_status": ra.completeness_status,
                "risk_classification": ra.risk_classification,
                "risk_reasoning": ra.risk_reasoning,
                "root_cause_recommendation": ra.root_cause_recommendation,
                "capa_recommendation": ra.capa_recommendation,
                "duplicate_status": ra.duplicate_status
            }
            
        db_history = crud.get_chat_history(db, chat_req.complaint_id)
        history = [{"sender": m.sender, "message": m.message} for m in db_history]
    else:
        complaint_data = chat_req.current_extracted_fields.get("extracted_fields", {}) if chat_req.current_extracted_fields else {}
        risk_data = chat_req.current_extracted_fields.get("risk_assessment", {}) if chat_req.current_extracted_fields else {}
        history = chat_req.chat_history or []

    # Run conversational agent with corrections capability
    chat_result = run_chat_assistant(
        message=chat_req.message,
        chat_history=history,
        complaint_data=complaint_data,
        risk_data=risk_data,
        groq_api_key=x_groq_key
    )
    
    reply = chat_result.get("reply", "")
    extracted_fields = chat_result.get("extracted_fields", {})
    risk_assessment = chat_result.get("risk_assessment", {})
    
    # Save corrections back to DB if complaint exists
    if db_complaint:
        import json
        db_updates = {**extracted_fields}
        
        # Sync risk columns stored in the primary complaint table
        if "severity" in risk_assessment:
            db_updates["severity"] = risk_assessment["severity"]
        if "suggested_next_action" in risk_assessment:
            db_updates["suggested_next_action"] = risk_assessment["suggested_next_action"]
        if "initial_risk_assessment" in risk_assessment:
            db_updates["initial_risk_assessment"] = risk_assessment["initial_risk_assessment"]
        if "priority" in risk_assessment:
            db_updates["priority"] = risk_assessment["priority"]
            
        db_risk_updates = {**risk_assessment}
        if "checklist" in db_risk_updates or "is_complete" in db_risk_updates:
            completeness = {
                "product_name": db_risk_updates.get("checklist", {}).get("product_name", False),
                "batch_number": db_risk_updates.get("checklist", {}).get("batch_number", False),
                "description": db_risk_updates.get("checklist", {}).get("description", False),
                "customer_name": db_risk_updates.get("checklist", {}).get("customer_name", False),
                "is_complete": db_risk_updates.get("is_complete", False),
                "missing_reason": db_risk_updates.get("missing_reason", "")
            }
            db_risk_updates["completeness_status"] = json.dumps(completeness)
            
        crud.update_complaint(db, db_complaint, db_updates, db_risk_updates)

    if chat_req.complaint_id:
        crud.create_chat_message(db, chat_req.complaint_id, "user", chat_req.message)
        crud.create_chat_message(db, chat_req.complaint_id, "assistant", reply)
        
        db_history = crud.get_chat_history(db, chat_req.complaint_id)
        updated_history = [{"sender": m.sender, "message": m.message} for m in db_history]
    else:
        updated_history = list(history)
        updated_history.append({"sender": "user", "message": chat_req.message})
        updated_history.append({"sender": "assistant", "message": reply})
        
    return {
        "reply": reply,
        "chat_history": updated_history,
        "extracted_fields": extracted_fields,
        "risk_assessment": risk_assessment
    }

@app.get("/api/statistics")
def read_statistics(db: Session = Depends(get_db)):
    """
    Returns analytics summary statistics for quality metrics.
    """
    return crud.get_statistics(db)

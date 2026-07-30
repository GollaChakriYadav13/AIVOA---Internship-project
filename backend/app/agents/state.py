from typing import Dict, List, Any, Optional, TypedDict
from typing_extensions import Required

class AgentState(TypedDict):
    # Inputs
    raw_text: Required[str]
    groq_api_key: Optional[str]
    db_duplicates_context: Optional[str]  # details of potentially similar complaints from DB
    
    # Outputs (intermediate and final)
    extracted_fields: Dict[str, Any]
    completeness_status: Dict[str, Any]
    risk_assessment: Dict[str, Any]
    
    # Conversational state
    chat_history: List[Dict[str, str]]
    next_node: str

import sys
import os
import json

# Ensure backend root is on path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.agents.graph import compiled_graph
from app.agents.parser import parse_document

def test_local_agent():
    mock_file_path = os.path.join(
        os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
        "mock_complaints",
        "complaint_sterile_contamination.txt"
    )
    
    print(f"Reading mock complaint from: {mock_file_path}")
    if not os.path.exists(mock_file_path):
        print("ERROR: Mock file does not exist!")
        return
        
    text = parse_document(mock_file_path)
    print("\nParsed text successfully. Raw character length:", len(text))
    
    initial_state = {
        "raw_text": text,
        "groq_api_key": None,  # Test the local rules-based fallback engine
        "db_duplicates_context": "Simulated Duplicate Check: Batch 'B20491' matches 1 other record.",
        "extracted_fields": {},
        "completeness_status": {},
        "risk_assessment": {},
        "chat_history": [],
        "next_node": ""
    }
    
    print("\nInvoking LangGraph workflow...")
    final_state = compiled_graph.invoke(initial_state)
    
    print("\nWorkflow completed. Extracted Fields:")
    print(json.dumps(final_state.get("extracted_fields"), indent=2))
    
    print("\nAI Copilot Risk Profile:")
    print(json.dumps(final_state.get("risk_assessment"), indent=2))
    
    print("\n--- Test passed successfully! ---")

if __name__ == "__main__":
    test_local_agent()

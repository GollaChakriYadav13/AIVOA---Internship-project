# Implementation Plan: AI-Powered Customer Complaint Management System

Build an AI-Powered Customer Complaint Management System for pharmaceutical manufacturing (API & FDF Quality Assurance), meeting the requirements of AIVOA's Round 1 assessment.

## User Review Required

> [!IMPORTANT]
> The mandatory technology stack consists of:
> - **Frontend**: React + Redux (Vite project setup)
> - **Backend**: Python + FastAPI
> - **AI Agent Framework**: LangGraph
> - **LLMs**: Groq (utilizing `gemma2-9b-it` or `llama-3.3-70b-versatile` models)
> - **Database**: SQL-based (PostgreSQL / MySQL, supporting SQLite as a local fallback for convenience)
> - **Typography**: Google Inter font with premium UI styling.

> [!NOTE]
> We will configure the backend to use the **Groq API key**. The user will be able to supply their Groq API Key via:
> 1. An environment variable `GROQ_API_KEY` on the backend.
> 2. Or directly inputting the Groq API key in the UI for configuration, which will be saved in the React store and sent in request headers to the backend. This ensures the application runs seamlessly even if no key is pre-configured on the server.

---

## Proposed System Architecture

### 1. LangGraph Workflow (Backend Agent)

We will define a stateful LangGraph workflow representing the "AI Complaint Intake Assistant" and "AI Copilot Risk Assessment".

```mermaid
graph TD
    Start([Receive Document / Text]) --> Node1[Parse Document]
    Node1 --> Node2[Analyze Completeness]
    Node2 --> Node3[Assess Risk & Severity]
    Node3 --> Node4[Suggest Root Cause & CAPA]
    Node4 --> Node5[Duplicate Detection]
    Node5 --> End([State Extraction Complete])
```

- **Parse Document Node**: Uses the LLM to read the raw text or parsed document and extract standard QA/QMS fields (Product Name, Batch Number, Customer Details, etc.).
- **Completeness Node**: Evaluates if the critical fields required by pharmaceutical regulations (like Batch Number, Customer Name, and Description) are present.
- **Risk Assessment Node**: Formulates the initial severity and priority based on safety criteria (e.g. Critical, Major, Minor).
- **CAPA Node**: Generates potential root cause categories and immediate corrective/preventive action recommendations.
- **Duplicate Detection Node**: Searches the database for complaints with similar products, batches, or symptoms, flagging potential recurrences.

---

## Proposed Changes

### Backend Component (`/backend`)
We will create a FastAPI project with the following files:

#### [NEW] [requirements.txt](file:///c:/Users/91630/OneDrive/Attachments/AIVOA%20-%20internship/backend/requirements.txt)
Defines project dependencies including `fastapi`, `uvicorn`, `langgraph`, `langchain-groq`, `sqlalchemy`, `pydantic`, `python-multipart`, `pypdf`, `docx2txt`, `python-dotenv`.

#### [NEW] [database.py](file:///c:/Users/91630/OneDrive/Attachments/AIVOA%20-%20internship/backend/app/database.py)
SQLAlchemy engine, session maker, and declarative base class.

#### [NEW] [models.py](file:///c:/Users/91630/OneDrive/Attachments/AIVOA%20-%20internship/backend/app/models.py)
SQL tables:
- `Complaint`: Primary customer complaint record with all fields (Product, Batch, Severity, etc.).
- `RiskAssessment`: Associated risk assessment details (completeness, root cause, CAPA, severity reasoning).
- `ChatMessage`: Chat history of conversations with the AI Assistant for each complaint.

#### [NEW] [schemas.py](file:///c:/Users/91630/OneDrive/Attachments/AIVOA%20-%20internship/backend/app/schemas.py)
Pydantic schemas for data serialization and API requests/responses.

#### [NEW] [parser.py](file:///c:/Users/91630/OneDrive/Attachments/AIVOA%20-%20internship/backend/app/agents/parser.py)
Helper functions to parse uploaded files (`.pdf`, `.docx`, `.txt`, `.eml`) into raw text for agent processing.

#### [NEW] [state.py](file:///c:/Users/91630/OneDrive/Attachments/AIVOA%20-%20internship/backend/app/agents/state.py)
LangGraph state structure defining variables for input text, extracted fields, completeness, risk, CAPA, duplicates, and chat history.

#### [NEW] [graph.py](file:///c:/Users/91630/OneDrive/Attachments/AIVOA%20-%20internship/backend/app/agents/graph.py)
Defines the LangGraph nodes and compiles the state graph. Includes fallback mocking/simulation logic in case the Groq API key is invalid or missing, allowing full system testing without a valid token.

#### [NEW] [main.py](file:///c:/Users/91630/OneDrive/Attachments/AIVOA%20-%20internship/backend/app/main.py)
FastAPI application containing endpoints:
- `POST /api/extract`: Accepts document upload or raw text, runs LangGraph extraction, and returns structured data.
- `POST /api/complaints`: Saves a new complaint record and its risk assessment to the database.
- `GET /api/complaints`: Lists all logged complaints.
- `POST /api/chat`: Handles chat queries about a complaint, running a conversational agent context.
- `GET /api/statistics`: Returns statistics on complaints (severity breakdown, product distribution) for the dashboard.

---

### Frontend Component (`/frontend`)
We will create a React UI using Vite and Redux Toolkit.

#### [NEW] [package.json](file:///c:/Users/91630/OneDrive/Attachments/AIVOA%20-%20internship/frontend/package.json)
React setup with dependencies: `@reduxjs/toolkit`, `react-redux`, `lucide-react` (icons), `recharts` (for beautiful analytics), and general styling dependencies.

#### [NEW] [complaintSlice.js](file:///c:/Users/91630/OneDrive/Attachments/AIVOA%20-%20internship/frontend/src/store/complaintSlice.js)
Redux Slice storing:
- Extracted and current form state.
- Upload/Extraction statuses and progress values.
- AI Assistant chat histories.
- Saved complaints list and stats.
- Settings (like user-provided Groq API key).

#### [NEW] [App.jsx](file:///c:/Users/91630/OneDrive/Attachments/AIVOA%20-%20internship/frontend/src/App.jsx) & [index.css](file:///c:/Users/91630/OneDrive/Attachments/AIVOA%20-%20internship/frontend/src/index.css)
- **CSS**: A modern, premium dark/glassmorphic design system using the Google Inter font. Uses CSS custom properties for color tokens (hsl) with animations, subtle gradients, and clean shadows.
- **App Layout**: A dashboard layout containing two main modes:
  1. **Log Complaint**: The main screen shown in the screenshot, featuring the multi-section Form on the left and the AI Intake Assistant panel on the right.
  2. **Complaints History & Analytics**: A summary dashboard listing logged complaints, showing compliance stats, CAPA status, and simple charts representing high-risk complaints.

#### [NEW] [ComplaintForm.jsx](file:///c:/Users/91630/OneDrive/Attachments/AIVOA%20-%20internship/frontend/src/components/ComplaintForm.jsx)
Standard form fields for Log Customer Complaint:
1. Origin & Customer Details
2. Product & Batch Identification
3. Complaint Details
4. Initial Assessment & Priority

#### [NEW] [AIAssistant.jsx](file:///c:/Users/91630/OneDrive/Attachments/AIVOA%20-%20internship/frontend/src/components/AIAssistant.jsx)
The right-side assistant:
- File dropzone (PDF/DOCX/TXT/EML) & text box input.
- Animated extraction progress bar.
- Interactive conversational chat window to discuss the complaint with the LLM (e.g., "Summarize the complaint", "What is the batch number?", etc.).

#### [NEW] [RiskAssessment.jsx](file:///c:/Users/91630/OneDrive/Attachments/AIVOA%20-%20internship/frontend/src/components/RiskAssessment.jsx)
Renders the results of the "AI Copilot Risk Assessment":
- Completeness status checklist.
- Risk/Severity classification reasoning.
- Recommended root cause and CAPA actions.
- Warning tags if potential duplicates are detected.

---

## Verification Plan

### Automated Tests
- Run Python script validation to check backend startup:
  ```bash
  python -m app.main --dry-run
  ```
- Run frontend build to ensure there are no bundling or syntax errors:
  ```bash
  npm run build
  ```

### Manual Verification
- Upload test documents (we will write realistic mock complaint documents in `.txt` format, such as batch deviations, purity complaints, or packaging defects).
- Confirm that the AI parses the complaint details and fills out the form.
- Verify that the Risk Assessment panel populates with CAPA suggestions, severity classifications, and completeness checklists.
- Verify chat responses.
- Save complaints and check they are successfully persisted in the SQLite/SQL database and visible in the History & Analytics view.

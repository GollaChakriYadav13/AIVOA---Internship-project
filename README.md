# AI-Powered Customer Complaint Management System (QMS)

An AI-native Quality Management System (QMS) module designed for Active Pharmaceutical Ingredients (API) and Finished Dosage Forms (FDF) quality assurance, built for the **AIVOA Round 1 AI Product Engineer Assessment**.

This system allows QA officers to input customer complaints (via email copies, call transcripts, or uploading PDF/DOCX/TXT/EML files), extracts critical GMP parameters using a stateful **LangGraph** workflow, performs safety triage, suggests root causes and Corrective and Preventive Actions (CAPA), cross-references batch numbers for duplicate incidents, and enables conversational consultation with an AI Copilot.

---

## 🌟 Key Features

1. **AI Document Intake Assistant**:
   - Accepts plain text pasting or file uploads (PDF, DOCX, TXT, EML formats).
   - Simulates active parsing progress via an animated progress bar.
2. **Stateful LangGraph Workflow (Multi-Agent Engine)**:
   - **Parser Node**: Reads raw complaint data and maps standard fields (Product, Batch, Customer, Source, Dates, etc.).
   - **Completeness Auditor Node**: Evaluates if the critical fields required by FDA/GMP guidelines are present.
   - **Triage & Risk Manager Node**: Determines Severity (Critical, Major, Minor), Priority (High, Medium, Low), and Risk Classification.
   - **CAPA Coordinator Node**: Proposes root causes and immediate containment actions.
   - **Duplicate Detector Node**: Interrogates the database for prior complaints logged under the same batch number.
3. **Editable QMS Form**:
   - The AI automatically extracts fields and populates the 4-part form on the left.
   - The form remains fully editable, allowing the QA officer to inspect, correct, and save the record.
4. **Interactive AI Case Copilot**:
   - A real-time chat interface populated on the right.
   - Allows conversational queries about the active case (e.g. *"Summarize the issue"*, *"Why is it classified as Critical?"*, *"What CAPAs are suggested?"*).
5. **Historical Quality Log & Search Dashboard**:
   - A searchable database listing all logged complaints.
   - Detailed side panel inspection of previous quality risk assessments and audit histories.
   - Retains a persistent conversational history for logged cases.
6. **QA Metrics Analytics Dashboard**:
   - Live visualizations of QA trends: Severity breakdowns, defect types, and product incident rates.
7. **Robust Rule-Based Simulation Fallback**:
   - If a Groq API Key is not set or is invalid, the backend automatically engages a pattern-matching QMS rules engine. **The application remains 100% functional without an API key.**

---

## 🛠️ Technology Stack

- **Frontend**:
  - React (JSX, Hooks) initialized with Vite.
  - Redux Toolkit for state management.
  - Recharts for data visualization charts.
  - Lucide-React for premium iconography.
  - Vanilla CSS glassmorphic dark theme with Google Inter typography.
- **Backend**:
  - Python with FastAPI.
  - LangGraph for multi-agent graph orchestration.
  - SQLAlchemy ORM.
  - SQLite database (pre-seeded on startup).
  - Python-Multipart, PyPDF, Docx2txt, and Email libraries for document parsing.
- **LLM Integrations**:
  - Groq API (`gemma2-9b-it` for structured JSON extraction and `llama-3.3-70b-versatile` for conversational chat).

---

## 📁 Repository Structure

```
AIVOA - internship/
├── backend/
│   ├── app/
│   │   ├── agents/
│   │   │   ├── __init__.py
│   │   │   ├── graph.py       # LangGraph agents & rule-based engine fallback
│   │   │   ├── parser.py      # File parsers (PDF, EML, DOCX, TXT)
│   │   │   ├── prompts.py     # System Prompts for AI agents
│   │   │   └── state.py       # Agent TypedDict state
│   │   ├── __init__.py
│   │   ├── crud.py            # Database operations
│   │   ├── database.py        # SQLAlchemy configuration
│   │   ├── main.py            # FastAPI routes & startup database seed
│   │   ├── models.py          # SQLAlchemy models
│   │   └── schemas.py         # Pydantic schema validation
│   ├── requirements.txt       # Backend dependencies
│   ├── run.py                 # Backend start script
│   └── test_agent.py          # Local agent verification script
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AIAssistant.jsx
│   │   │   ├── ComplaintForm.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Header.jsx
│   │   │   ├── Notification.jsx
│   │   │   └── RiskAssessment.jsx
│   │   ├── store/
│   │   │   ├── complaintSlice.js
│   │   │   └── index.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── mock_complaints/           # Sample files for demonstration
    ├── complaint_sterile_contamination.txt
    ├── complaint_sealing_defect.eml
    └── complaint_efficacy_failure.txt
```

---

## 🚀 How to Run the Application

### 1. Set Up and Run the Backend Server

1. Open your terminal and navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Activate the pre-created virtual environment:
   - **Windows (PowerShell)**:
     ```powershell
     .\venv\Scripts\Activate.ps1
     ```
   - **Windows (CMD)**:
     ```cmd
     .\venv\Scripts\activate.bat
     ```
   - **macOS/Linux**:
     ```bash
     source venv/bin/activate
     ```
3. *(Optional)* Set your Groq API Key:
   - **Windows (PowerShell)**:
     ```powershell
     $env:GROQ_API_KEY="your-groq-api-key"
     ```
   - **macOS/Linux**:
     ```bash
     export GROQ_API_KEY="your-groq-api-key"
     ```
   *Note: If no key is set, the application uses the rules engine fallback.*
4. Start the FastAPI development server:
   ```bash
   python run.py
   ```
   The backend API will run at `http://127.0.0.1:8000/`.

---

### 2. Set Up and Run the Frontend Client

1. Open a new terminal window and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Run Vite's development server:
   ```bash
   npm run dev
   ```
   The frontend will run at `http://localhost:5173/`. Open this link in your browser.

---

## 📝 Demo and Test Instructions

1. **Explore Seeding Data**:
   - On opening the frontend, click **"Complaints Database"** in the top navigation.
   - You will see 3 pre-seeded incidents representing:
     - Infusion particulate contamination (Critical)
     - Blister heat-sealing leakage (Major)
     - Tablet efficacy deviation (Minor)
   - Click **"Inspect"** on any record to view details and try chatting with the AI Copilot.
2. **Explore QA Analytics**:
   - Click **"QA Analytics"** to view charts displaying quality risk metrics.
3. **Log a New Complaint**:
   - Go to **"Log Customer Complaint"**.
   - You can upload or drag-and-drop the files inside the `mock_complaints/` directory. Alternatively, copy and paste their text.
   - The AI Copilot will start extracting details, checking completeness, auditing duplicate records, suggesting root causes, and populating the form.
   - You can adjust the Groq API key directly via the **"Configure Groq"** button in the header.

# 🌐 Deployment Guide: AIVOA QMS Application

This guide explains how to deploy your AI-powered Customer Complaint Management System so that your company, colleagues, and friends can access and test it online.

---

## ⚡ Option 1: Instant Sharing (Exposing Local Server)
If you want to share the application **right now** directly from your local machine without setting up complex cloud hosting accounts, you can expose your local ports using a tunneling tool.

### Using `localtunnel` (Easiest, No Sign-up Required)
1. Ensure both your backend (port `8000`) and frontend (port `5173`) servers are running on your machine.
2. Open a new terminal and run:
   ```bash
   npx localtunnel --port 5173
   ```
3. This command will output a public URL (e.g., `https://gorgeous-cat-giggle.localtunnel.me`).
4. Give this URL to your colleagues and friends! They will be able to access your React frontend immediately.
   *(Note: For the AI features to work, the backend must also be exposed or they can configure their own Groq Key in the UI).*

---

## ☁️ Option 2: Permanent Cloud Deployment (Vercel + Render)
For a permanent, 24/7 online website, the best modern standard is to host the **React Frontend on Vercel** and the **FastAPI Backend on Render**. Both platforms offer free tiers that are perfect for demonstrations.

```mermaid
graph LR
    User([User Browser]) -->|Vercel Url| Frontend[React UI on Vercel]
    Frontend -->|API Requests| Backend[FastAPI on Render]
    Backend -->|Local DB| SQLite[(SQLite Database)]
```

### Part 1: Prepare Your Code
1. Push your folder `AIVOA - internship` to a new repository on your **GitHub** account.
2. Ensure you have your `.gitignore` configured to ignore `node_modules`, `venv`, and `complaints.db`.

---

### Part 2: Deploy the FastAPI Backend to Render
Render can host your Python backend for free and compile dependencies automatically.

1. Sign up/Log in to **[Render.com](https://render.com/)**.
2. Click **New +** and select **Web Service**.
3. Connect your GitHub account and select your repository.
4. Configure the Web Service settings:
   - **Name**: `aivoa-qms-backend`
   - **Region**: Choose closest to you (e.g., Oregon or Frankfurt).
   - **Root Directory**: `backend` (Important: Set this so Render only builds the backend folder).
   - **Runtime**: `Python`
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
5. Under **Advanced / Environment Variables**, add:
   - `GROQ_API_KEY`: `your_groq_api_key_here` (Optional - if you want pre-configured Groq access).
6. Click **Deploy Web Service**.
7. Once successfully deployed, Render will provide your backend API URL, for example:
   👉 `https://aivoa-qms-backend.onrender.com`

---

### Part 3: Deploy the React Frontend to Vercel
Vercel is the premier platform for Vite/React applications.

1. Sign up/Log in to **[Vercel.com](https://vercel.com/)**.
2. Click **Add New** -> **Project**.
3. Import your GitHub repository.
4. Configure the Project settings:
   - **Framework Preset**: `Vite` (Vercel detects this automatically).
   - **Root Directory**: Click *Edit* and select the `frontend` folder (Important: Set this so Vercel builds the React client).
5. Open the **Environment Variables** accordion and add:
   - **Key**: `VITE_API_URL`
   - **Value**: `https://aivoa-qms-backend.onrender.com/api` (Replace this with the actual backend API URL provided by Render in Part 2, appending `/api` at the end).
6. Click **Deploy**.
7. In a few seconds, Vercel will give you a live production website URL, for example:
   👉 `https://aivoa-qms-frontend.vercel.app`

---

### 🔍 Verification Checklist
- [ ] Open the Vercel URL in your browser.
- [ ] Go to the **Complaints Database** tab and ensure the pre-seeded incidents load successfully (this confirms the React app is communicating with your Render API backend).
- [ ] Try uploading a PDF or chatting with the AI Intake Copilot to ensure everything works online.

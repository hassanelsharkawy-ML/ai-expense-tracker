# 💰 AI Expense Tracker

An AI-powered expense tracking application that helps users manage, analyze, and understand their spending through natural language conversations and interactive dashboards.

## 🚀 Overview

AI Expense Tracker is a full-stack application that combines Artificial Intelligence with personal finance management.

Users can interact with an AI assistant to record expenses, retrieve transactions, calculate spending totals, and analyze their financial activities using natural language.

The application also provides an interactive dashboard with visual charts and financial statistics.

## ✨ Features

- 🤖 **AI Expense Assistant:** Manage expenses using natural language.
- ➕ **Add Expenses:** Record expenses with descriptions, amounts, and categories.
- 📋 **View Expenses:** Retrieve previously recorded transactions.
- 📊 **Interactive Dashboard:** Visualize spending through charts and statistics.
- 📈 **Expense Analytics:** Track total expenses, average spending, and category breakdowns.
- 🔐 **Authentication:** Secure user registration and login using JWT.
- 👤 **User Isolation:** Each user can access their own financial data.
- 🌐 **Arabic Interface:** Arabic dashboard with RTL support.

## 🛠️ Tech Stack

### Backend
- Python
- FastAPI
- SQLite
- Groq API
- OpenAI-compatible Function Calling
- JWT Authentication
- Bcrypt

### Frontend
- React
- TypeScript
- Vite
- TanStack Router
- Tailwind CSS
- Recharts
- Lucide React

## 📁 Project Structure

```text
ai-expense-tracker/
│
├── backend/
│   ├── api.py
│   ├── database.py
│   ├── tools.py
│   ├── requirements.txt
│   └── ...
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── ...
│
├── .gitignore
└── README.md
```

## ⚙️ Installation & Setup

### 1. Clone the repository

```bash
git clone YOUR_REPOSITORY_URL
cd ai-expense-tracker
```

### 2. Backend Setup

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment:

Windows:

```powershell
.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create a `.env` file inside the backend directory:

```env
GROQ_API_KEY=your_groq_api_key
SECRET_KEY=your_secret_key
```

Run the backend:

```bash
uvicorn api:app --reload
```

Backend API:

`http://127.0.0.1:8000`

API Documentation:

`http://127.0.0.1:8000/docs`

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local development URL displayed in your terminal.

## 🔐 Security

- Passwords are hashed using Bcrypt.
- Authentication is handled using JWT.
- Protected API endpoints require authentication.
- User data is isolated by user ID.
- API keys and secret credentials must be stored in environment variables.

## 📊 Dashboard

The dashboard provides:
- Total expenses.
- Number of transactions.
- Average expense.
- Top spending category.
- Category distribution chart.
- Monthly expense chart.

## 🎯 Project Goal

The goal of this project is to demonstrate how AI-powered natural language interaction can simplify personal expense management and provide meaningful financial insights.

## 👨‍💻 Author

**Hassan Elsharkawy**

AI Expense Tracker – Full Stack AI Application.
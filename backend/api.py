from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel

from auth import register_user, verify_user, create_token, decode_token
from main import chat_with_ai, get_system_prompt
from tools import get_dashboard_stats
import os
app = FastAPI(title="AI Expense Tracker")

FRONTEND_URL = os.getenv(
    "FRONTEND_URL",
    "http://localhost:8081"
)


@app.get("/")
def health_check():
    return {
        "status": "ok",
        "message": "AI Expense Tracker API is running"
    }


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        FRONTEND_URL,
        "http://localhost:8081",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)



app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        FRONTEND_URL,
        "http://localhost:8081",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


FRONTEND_URL = os.getenv(
    "FRONTEND_URL",
    "http://localhost:8081"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        FRONTEND_URL,
        "http://localhost:8081",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

sessions = {}

bearer_scheme = HTTPBearer()


def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme)) -> dict:
    """Read the token from the Authorization header and return the user."""
    result = decode_token(credentials.credentials)
    if not result["success"]:
        raise HTTPException(status_code=401, detail=result["error"])
    return result["data"]


class ChatRequest(BaseModel):
    message: str


class ChatResponse(BaseModel):
    reply: str


class AuthRequest(BaseModel):
    username: str
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


@app.post("/register")
def register(request: AuthRequest):
    result = register_user(request.username, request.password)
    if not result["success"]:
        raise HTTPException(status_code=400, detail=result["error"])
    return {"message": "User created successfully."}


@app.post("/login", response_model=TokenResponse)
def login(request: AuthRequest):
    result = verify_user(request.username, request.password)
    if not result["success"]:
        raise HTTPException(status_code=401, detail=result["error"])

    user = result["data"]
    token = create_token(user["id"], user["username"])
    return TokenResponse(access_token=token)


@app.post("/chat", response_model=ChatResponse)
def chat(request: ChatRequest, user: dict = Depends(get_current_user)):
    user_id = user["id"]

    if user_id not in sessions:
        sessions[user_id] = [{"role": "system", "content": get_system_prompt()}]

    history = sessions[user_id]
    reply = chat_with_ai(user_id, request.message, history)
    return ChatResponse(reply=reply)
@app.get("/dashboard")
def dashboard(user: dict = Depends(get_current_user)):
    user_id = user["id"]

    result = get_dashboard_stats(user_id)

    if not result["success"]:
        raise HTTPException(status_code=400, detail=result["error"])

    return result["data"]
import os
from datetime import datetime, timedelta, timezone

import bcrypt
import jwt
import psycopg
from dotenv import load_dotenv

from database import get_connection

load_dotenv()

SECRET_KEY = os.getenv("SECRET_KEY")
ALGORITHM = "HS256"
TOKEN_EXPIRE_HOURS = 24


def register_user(username: str, password: str) -> dict:
    """Create a new user with a hashed password."""

    username = username.strip()

    if len(username) < 3:
        return {"success": False, "error": "Username must be at least 3 characters."}

    if len(password) < 6:
        return {"success": False, "error": "Password must be at least 6 characters."}

    password_hash = bcrypt.hashpw(
        password.encode("utf-8"),
        bcrypt.gensalt()
    ).decode("utf-8")

    try:
        with get_connection() as conn:
            cursor = conn.execute(
                """
                INSERT INTO users (username, password_hash)
                VALUES (%s, %s)
                RETURNING id
                """,
                (username, password_hash),
            )

            user_id = cursor.fetchone()["id"]

    except psycopg.errors.UniqueViolation:
        return {"success": False, "error": "Username already exists."}

    return {
        "success": True,
        "data": {
            "id": user_id,
            "username": username
        }
    }


def verify_user(username: str, password: str) -> dict:
    """Check username and password."""

    with get_connection() as conn:
        row = conn.execute(
            """
            SELECT id, username, password_hash
            FROM users
            WHERE username = %s
            """,
            (username.strip(),),
        ).fetchone()

    if row is None:
        return {"success": False, "error": "Invalid username or password."}

    if not bcrypt.checkpw(
        password.encode("utf-8"),
        row["password_hash"].encode("utf-8")
    ):
        return {"success": False, "error": "Invalid username or password."}

    return {
        "success": True,
        "data": {
            "id": row["id"],
            "username": row["username"]
        }
    }


def create_token(user_id: int, username: str) -> str:
    """Create a signed JWT token."""

    payload = {
        "sub": str(user_id),
        "username": username,
        "exp": datetime.now(timezone.utc)
        + timedelta(hours=TOKEN_EXPIRE_HOURS),
    }

    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


def decode_token(token: str) -> dict:
    """Decode JWT token."""

    try:
        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )

    except jwt.ExpiredSignatureError:
        return {"success": False, "error": "Token has expired."}

    except jwt.InvalidTokenError:
        return {"success": False, "error": "Invalid token."}

    return {
        "success": True,
        "data": {
            "id": int(payload["sub"]),
            "username": payload["username"]
        }
    }
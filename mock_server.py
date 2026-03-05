"""
Simple Mock API Server for Testing
===================================
Tạo mock API endpoints để test framework
"""

from fastapi import FastAPI, HTTPException, Header
from fastapi.middleware.cors import CORSMiddleware
from typing import Optional, List, Dict
import uvicorn
from pydantic import BaseModel
import time

app = FastAPI(title="Mock API Server")

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mock database
users_db = [
    {"id": 1, "name": "John Doe", "email": "john@example.com", "age": 30, "status": "active"},
    {"id": 2, "name": "Jane Smith", "email": "jane@example.com", "age": 25, "status": "active"},
]
posts_db = [
    {"id": 1, "title": "Post 1", "content": "Content 1", "userId": 1},
    {"id": 2, "title": "Post 2", "content": "Content 2", "userId": 2},
]
next_user_id = 3
next_post_id = 3

# Models
class User(BaseModel):
    name: str
    email: str
    age: Optional[int] = None

class LoginRequest(BaseModel):
    email: str
    password: str

class RegisterRequest(BaseModel):
    name: str
    email: str
    password: str
    confirmPassword: Optional[str] = None


# ═══════════════════════════════════════════════════════════
#  BASIC ENDPOINTS
# ═══════════════════════════════════════════════════════════

@app.get("/")
def root():
    return {"message": "Mock API Server is running", "version": "1.0.0"}

@app.get("/api/users")
def get_users():
    """GET all users"""
    return users_db

@app.get("/api/posts")
def get_posts():
    """GET all posts"""
    return posts_db

@app.get("/api/users/{user_id}")
def get_user(user_id: int):
    """GET user by ID"""
    user = next((u for u in users_db if u["id"] == user_id), None)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user


# ═══════════════════════════════════════════════════════════
#  CRUD OPERATIONS
# ═══════════════════════════════════════════════════════════

@app.post("/api/users", status_code=201)
def create_user(user: User):
    """POST - Create new user"""
    global next_user_id
    
    # Validate email format
    if "@" not in user.email or "." not in user.email:
        raise HTTPException(status_code=400, detail="Invalid email format")
    
    # Validate age
    if user.age is not None and user.age < 0:
        raise HTTPException(status_code=400, detail="Age cannot be negative")
    
    new_user = {
        "id": next_user_id,
        "name": user.name,
        "email": user.email,
        "age": user.age,
        "status": "active"
    }
    users_db.append(new_user)
    next_user_id += 1
    return new_user

@app.put("/api/users/{user_id}")
def update_user(user_id: int, user: User):
    """PUT - Update user"""
    user_index = next((i for i, u in enumerate(users_db) if u["id"] == user_id), None)
    if user_index is None:
        raise HTTPException(status_code=404, detail="User not found")
    
    users_db[user_index].update({
        "name": user.name,
        "email": user.email,
        "age": user.age
    })
    return users_db[user_index]

@app.patch("/api/users/{user_id}")
def partial_update_user(user_id: int, updates: dict):
    """PATCH - Partial update user"""
    user_index = next((i for i, u in enumerate(users_db) if u["id"] == user_id), None)
    if user_index is None:
        raise HTTPException(status_code=404, detail="User not found")
    
    users_db[user_index].update(updates)
    return users_db[user_index]

@app.delete("/api/users/{user_id}", status_code=204)
def delete_user(user_id: int):
    """DELETE - Delete user"""
    user_index = next((i for i, u in enumerate(users_db) if u["id"] == user_id), None)
    if user_index is None:
        raise HTTPException(status_code=404, detail="User not found")
    
    users_db.pop(user_index)
    return None


# ═══════════════════════════════════════════════════════════
#  AUTHENTICATION
# ═══════════════════════════════════════════════════════════

@app.post("/api/auth/login")
def login(request: LoginRequest):
    """POST - Login"""
    # Mock authentication
    if request.email == "user@example.com" and request.password == "validPassword123":
        return {
            "token": "mock-jwt-token-12345",
            "user": {
                "id": 1,
                "name": "Test User",
                "email": request.email
            }
        }
    elif request.email == "admin@example.com" and request.password == "adminPassword":
        return {
            "token": "mock-admin-token-67890",
            "user": {
                "id": 999,
                "name": "Admin User",
                "email": request.email,
                "role": "admin"
            }
        }
    else:
        raise HTTPException(status_code=401, detail="Invalid credentials")

@app.post("/api/auth/register", status_code=201)
def register(request: RegisterRequest):
    """POST - Register"""
    # Check password strength
    if len(request.password) < 5:
        raise HTTPException(status_code=400, detail="Password too weak")
    
    # Check if email exists
    if any(u["email"] == request.email for u in users_db):
        raise HTTPException(status_code=409, detail="Email already exists")
    
    return {
        "userId": next_user_id,
        "message": "User registered successfully"
    }

@app.get("/api/users/me")
def get_current_user(authorization: Optional[str] = Header(None)):
    """GET - Get current user (protected endpoint)"""
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    token = authorization.replace("Bearer ", "")
    
    if token == "mock-jwt-token-12345":
        return {
            "id": 1,
            "name": "Test User",
            "email": "user@example.com"
        }
    elif token == "mock-admin-token-67890":
        return {
            "id": 999,
            "name": "Admin User",
            "email": "admin@example.com",
            "role": "admin"
        }
    else:
        raise HTTPException(status_code=401, detail="Invalid or expired token")


# ═══════════════════════════════════════════════════════════
#  SECURITY HEADERS
# ═══════════════════════════════════════════════════════════

@app.middleware("http")
async def add_security_headers(request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["X-RateLimit-Limit"] = "100"
    response.headers["X-RateLimit-Remaining"] = "99"
    return response


if __name__ == "__main__":
    print("🚀 Starting Mock API Server on http://localhost:3000")
    print("📚 API Documentation: http://localhost:3000/docs")
    uvicorn.run(app, host="0.0.0.0", port=3000, log_level="info")

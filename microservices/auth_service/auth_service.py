"""
AUTH SERVICE - Microservice 1
Handles: User registration, login, JWT token generation
Port: 8001
Database: auth_service (separate DB)
"""
from fastapi import FastAPI, Depends, HTTPException, status, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer
from sqlalchemy import Column, Integer, String, DateTime, Enum, text
from sqlalchemy.sql import func
from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from passlib.context import CryptContext
from jose import jwt
from datetime import datetime, timedelta
import os
from dotenv import load_dotenv
import enum
import random
import string

from shared.database import create_db_engine, get_session_local, Base
import httpx

load_dotenv()

# Configuration
SECRET_KEY = os.getenv("SECRET_KEY", "your-secret-key-change-in-production")
ALGORITHM = os.getenv("ALGORITHM", "HS256")
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "1440"))
NOTIFICATION_SERVICE_URL = os.getenv("NOTIFICATION_SERVICE_URL", "http://notification-service:8006")

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()

# Database setup
engine = create_db_engine("auth_service")
SessionLocal = get_session_local(engine)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# Models
class UserRole(str, enum.Enum):
    USER = "user"
    ADMIN = "admin"


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    full_name = Column(String(255), nullable=False)
    mobile_number = Column(String(20), nullable=True)
    role = Column(Enum(UserRole), default=UserRole.USER)
    is_active = Column(Integer, default=1)
    points = Column(Integer, default=0)
    skills_shared = Column(Integer, default=0)
    problems_solved = Column(Integer, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())


# Create tables
Base.metadata.create_all(bind=engine)

# OTP Storage (in-memory for simplicity - can be moved to Redis in production)
otp_storage = {}  # {mobile_number: {"otp": "123456", "expires_at": datetime}}


# Schemas
class UserRegister(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=6)
    full_name: str
    mobile_number: Optional[str] = None


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    id: int
    email: str
    full_name: str
    mobile_number: Optional[str] = None
    role: UserRole
    is_active: int
    points: int = 0
    skills_shared: int = 0
    problems_solved: int = 0
    created_at: datetime

    class Config:
        from_attributes = True


class AddPointsRequest(BaseModel):
    user_id: int
    points: int
    action_type: str  # "skill_shared" or "problem_solved"


class PointsConversionRequest(BaseModel):
    points_to_convert: int


class LeaderboardEntry(BaseModel):
    rank: int
    user_id: int
    full_name: str
    points: int
    skills_shared: int
    problems_solved: int


class SendOtpRequest(BaseModel):
    mobile_number: str = Field(..., min_length=10, max_length=15)


class VerifyOtpRequest(BaseModel):
    mobile_number: str = Field(..., min_length=10, max_length=15)
    otp: str = Field(..., min_length=4, max_length=6)


class TokenResponse(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse


# Helper functions
def hash_password(password: str) -> str:
    return pwd_context.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)


def create_access_token(data: dict, expires_delta: timedelta = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt


def generate_otp(length: int = 6) -> str:
    """Generate a random OTP"""
    return ''.join(random.choices(string.digits, k=length))


async def send_otp_sms(mobile_number: str, otp: str):
    """Send OTP via SMS (placeholder - integrate with SMS service)"""
    try:
        # TODO: Integrate with actual SMS service (Twilio, AWS SNS, etc.)
        # For now, just log it
        print(f"📱 [OTP] Sending OTP {otp} to {mobile_number}")
        # In production, call SMS service here
        return True
    except Exception as e:
        print(f"❌ [OTP] Failed to send SMS: {e}")
        return False


# FastAPI app
app = FastAPI(
    title="Auth Service",
    description="Authentication and user management microservice",
    version="1.0.0",
    docs_url="/docs"
)

# CORS
origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:5173,http://localhost:3000").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Endpoints
@app.get("/")
def root():
    return {"service": "Auth Service", "status": "running", "version": "1.0.0"}


@app.get("/health")
def health_check():
    return {"status": "healthy", "service": "auth"}


async def send_welcome_email_background(user_id: int, email: str, full_name: str):
    """Background task to send welcome email"""
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.post(
                f"{NOTIFICATION_SERVICE_URL}/notifications/welcome-email",
                json={
                    "user_id": user_id,
                    "email": email,
                    "full_name": full_name
                }
            )
            if response.status_code == 200:
                print(f"✅ Welcome email sent to {email}")
            else:
                print(f"⚠️ Failed to send welcome email: {response.status_code}")
    except Exception as e:
        print(f"⚠️ Failed to send welcome email: {e}")


@app.post("/send-otp")
async def send_otp(request: SendOtpRequest):
    """Send OTP to mobile number"""
    mobile_number = request.mobile_number.strip()
    
    # Generate 6-digit OTP
    otp = generate_otp(6)
    
    # Store OTP with expiration (5 minutes)
    expires_at = datetime.utcnow() + timedelta(minutes=5)
    otp_storage[mobile_number] = {
        "otp": otp,
        "expires_at": expires_at
    }
    
    # Send OTP via SMS
    await send_otp_sms(mobile_number, otp)
    
    # For development: return OTP in response (remove in production)
    return {
        "message": "OTP sent successfully",
        "mobile_number": mobile_number,
        "otp": otp  # Remove this in production
    }


@app.post("/verify-otp")
async def verify_otp(request: VerifyOtpRequest):
    """Verify OTP for mobile number"""
    mobile_number = request.mobile_number.strip()
    otp = request.otp.strip()
    
    # Check if OTP exists
    if mobile_number not in otp_storage:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="OTP not found. Please request a new OTP."
        )
    
    stored_data = otp_storage[mobile_number]
    
    # Check if OTP expired
    if datetime.utcnow() > stored_data["expires_at"]:
        del otp_storage[mobile_number]
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="OTP has expired. Please request a new OTP."
        )
    
    # Verify OTP
    if stored_data["otp"] != otp:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid OTP. Please try again."
        )
    
    # OTP verified - remove it from storage
    del otp_storage[mobile_number]
    
    return {
        "message": "OTP verified successfully",
        "mobile_number": mobile_number,
        "verified": True
    }


@app.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
async def register(user_data: UserRegister, background_tasks: BackgroundTasks, db = Depends(get_db)):
    """Register a new user"""
    # Check if user exists
    existing_user = db.query(User).filter(User.email == user_data.email).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Create new user
    new_user = User(
        email=user_data.email,
        hashed_password=hash_password(user_data.password),
        full_name=user_data.full_name,
        mobile_number=user_data.mobile_number,
        role=UserRole.USER
    )
    
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    # Send welcome email in background (don't wait for it)
    background_tasks.add_task(
        send_welcome_email_background,
        new_user.id,
        new_user.email,
        new_user.full_name
    )
    
    # Generate token
    token_data = {
        "sub": new_user.email,
        "user_id": new_user.id,
        "role": new_user.role.value
    }
    access_token = create_access_token(token_data)
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": new_user
    }


@app.post("/login", response_model=TokenResponse)
def login(user_data: UserLogin, db = Depends(get_db)):
    """Login user"""
    user = db.query(User).filter(User.email == user_data.email).first()
    
    if not user or not verify_password(user_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    if user.is_active != 1:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User account is inactive"
        )
    
    # Generate token
    token_data = {
        "sub": user.email,
        "user_id": user.id,
        "role": user.role.value
    }
    access_token = create_access_token(token_data)
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user
    }


@app.get("/verify", response_model=UserResponse)
def verify_token_endpoint(db = Depends(get_db)):
    """
    Verify JWT token and return user data
    Used by other microservices to validate tokens
    """
    from shared.auth_middleware import verify_token, get_current_user_id
    from fastapi import Depends as D
    
    user_id = D(get_current_user_id)
    user = db.query(User).filter(User.id == user_id).first()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    return user


@app.get("/users/{user_id}", response_model=UserResponse)
def get_user_by_id(user_id: int, db = Depends(get_db)):
    """
    Get user by ID
    Used by other microservices to fetch user data
    """
    user = db.query(User).filter(User.id == user_id).first()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    return user


@app.get("/users/all")
def get_all_users(db = Depends(get_db)):
    """Get all users (for testing/debugging)"""
    users = db.query(User).all()
    return {
        "total": len(users),
        "users": [
            {
                "id": user.id,
                "email": user.email,
                "full_name": user.full_name,
                "role": user.role.value,
                "is_active": user.is_active,
                "points": user.points or 0,
                "skills_shared": user.skills_shared or 0,
                "problems_solved": user.problems_solved or 0,
                "created_at": user.created_at.isoformat() if user.created_at else None
            }
            for user in users
        ]
    }


@app.post("/points/add")
def add_points(request: AddPointsRequest, db = Depends(get_db)):
    """Add points to a user for skill sharing or problem solving"""
    user = db.query(User).filter(User.id == request.user_id).first()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # Add points
    user.points = (user.points or 0) + request.points
    
    # Update counters based on action type
    if request.action_type == "skill_shared":
        user.skills_shared = (user.skills_shared or 0) + 1
    elif request.action_type == "problem_solved":
        user.problems_solved = (user.problems_solved or 0) + 1
    
    db.commit()
    db.refresh(user)
    
    return {
        "message": f"Added {request.points} points successfully",
        "user_id": user.id,
        "total_points": user.points,
        "skills_shared": user.skills_shared,
        "problems_solved": user.problems_solved
    }


@app.get("/leaderboard")
def get_leaderboard(limit: int = 10, db = Depends(get_db)):
    """Get the leaderboard of top contributors"""
    users = db.query(User).filter(
        User.is_active == 1
    ).order_by(
        User.points.desc()
    ).limit(limit).all()
    
    leaderboard = []
    for rank, user in enumerate(users, 1):
        # Determine badge based on rank
        if rank == 1:
            badge = "🏆"
            title = "Best Contributor"
        elif rank == 2:
            badge = "🥈"
            title = "Top Mentor"
        elif rank == 3:
            badge = "🥉"
            title = "Problem Solver"
        elif (user.points or 0) >= 200:
            badge = "⭐"
            title = "Rising Star"
        else:
            badge = "🌟"
            title = "Contributor"
        
        leaderboard.append({
            "rank": rank,
            "user_id": user.id,
            "full_name": user.full_name,
            "email": user.email,
            "points": user.points or 0,
            "skills_shared": user.skills_shared or 0,
            "problems_solved": user.problems_solved or 0,
            "badge": badge,
            "title": title
        })
    
    return {
        "leaderboard": leaderboard,
        "total_users": len(users)
    }


@app.post("/points/convert")
def convert_points(request: PointsConversionRequest, db = Depends(get_db)):
    """Convert points to INR (10 points = 1 INR)"""
    from shared.auth_middleware import get_current_user_id
    from fastapi import Security
    from fastapi.security import HTTPAuthorizationCredentials
    
    # For now, we'll accept user_id in the request body for simplicity
    # In production, this should use JWT token to get user
    return {
        "message": "Points conversion feature",
        "conversion_rate": "10 points = ₹1",
        "min_points_required": 200,
        "points_requested": request.points_to_convert,
        "inr_value": request.points_to_convert / 10 if request.points_to_convert >= 200 else 0,
        "eligible": request.points_to_convert >= 200
    }


@app.post("/points/redeem/{user_id}")
def redeem_points(user_id: int, request: PointsConversionRequest, db = Depends(get_db)):
    """Redeem points for INR (10 points = 1 INR, minimum 200 points)"""
    user = db.query(User).filter(User.id == user_id).first()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    current_points = user.points or 0
    
    if request.points_to_convert < 200:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Minimum 200 points required for redemption"
        )
    
    if request.points_to_convert > current_points:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Insufficient points. You have {current_points} points."
        )
    
    # Calculate INR value (10 points = 1 INR)
    inr_value = request.points_to_convert / 10
    
    # Deduct points
    user.points = current_points - request.points_to_convert
    db.commit()
    db.refresh(user)
    
    return {
        "message": "Points redeemed successfully!",
        "points_redeemed": request.points_to_convert,
        "inr_value": inr_value,
        "remaining_points": user.points
    }


@app.get("/points/{user_id}")
def get_user_points(user_id: int, db = Depends(get_db)):
    """Get points and stats for a specific user"""
    user = db.query(User).filter(User.id == user_id).first()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    points = user.points or 0
    
    return {
        "user_id": user.id,
        "full_name": user.full_name,
        "points": points,
        "skills_shared": user.skills_shared or 0,
        "problems_solved": user.problems_solved or 0,
        "inr_value": points / 10,
        "can_redeem": points >= 200,
        "points_to_next_redemption": max(0, 200 - points)
    }


# Startup event - Migrate database and create admin user
@app.on_event("startup")
def startup_tasks():
    """Run startup tasks: migrate database and create admin user"""
    db = SessionLocal()
    try:
        # Add mobile_number column if it doesn't exist
        try:
            db.execute(text("ALTER TABLE users ADD COLUMN IF NOT EXISTS mobile_number VARCHAR(20)"))
            db.commit()
            print("✅ [Auth Service] Database migration: mobile_number column added")
        except Exception as e:
            db.rollback()
            if "already exists" not in str(e).lower() and "duplicate" not in str(e).lower():
                print(f"⚠️ [Auth Service] Migration note: {e}")
        
        # Add points tracking columns
        try:
            db.execute(text("ALTER TABLE users ADD COLUMN IF NOT EXISTS points INTEGER DEFAULT 0"))
            db.execute(text("ALTER TABLE users ADD COLUMN IF NOT EXISTS skills_shared INTEGER DEFAULT 0"))
            db.execute(text("ALTER TABLE users ADD COLUMN IF NOT EXISTS problems_solved INTEGER DEFAULT 0"))
            db.commit()
            print("✅ [Auth Service] Database migration: points tracking columns added")
        except Exception as e:
            db.rollback()
            if "already exists" not in str(e).lower() and "duplicate" not in str(e).lower():
                print(f"⚠️ [Auth Service] Migration note: {e}")
        
        # Create admin user
        admin_email = "admin@courseapp.com"
        admin_exists = db.query(User).filter(User.email == admin_email).first()
        
        if not admin_exists:
            admin_user = User(
                email=admin_email,
                hashed_password=hash_password("admin123"),
                full_name="Admin User",
                role=UserRole.ADMIN,
                is_active=1
            )
            db.add(admin_user)
            db.commit()
            print(f"✅ [Auth Service] Admin user created: {admin_email} / admin123")
    except Exception as e:
        print(f"❌ [Auth Service] Error in startup tasks: {e}")
    finally:
        db.close()


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)

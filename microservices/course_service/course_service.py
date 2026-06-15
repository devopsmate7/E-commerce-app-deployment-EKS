"""
SKILL SERVICE (formerly Course Service) - Microservice 2
Handles: Skill submissions and listings
Port: 8002
Database: course_service (separate DB)
"""
from fastapi import FastAPI, Depends, HTTPException, status, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import Column, Integer, String, DateTime, Text
from sqlalchemy.sql import func
from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime
import os
import sys
from dotenv import load_dotenv
import httpx

# Add shared modules to path
sys.path.append(os.path.join(os.path.dirname(__file__), '..'))
from shared.database import create_db_engine, get_session_local, Base
from shared.auth_middleware import verify_token, get_current_user_id

load_dotenv()

# Service URLs
AUTH_SERVICE_URL = os.getenv("AUTH_SERVICE_URL", "http://auth-service:8001")

# Points configuration
SKILL_SHARE_POINTS = 40  # Points for sharing a skill
PROBLEM_SOLVE_POINTS = 60  # Points for solving a problem


async def add_points_background(user_id: int, points: int, action_type: str):
    """Background task to add points to user"""
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.post(
                f"{AUTH_SERVICE_URL}/points/add",
                json={
                    "user_id": user_id,
                    "points": points,
                    "action_type": action_type
                }
            )
            if response.status_code == 200:
                print(f"✅ Added {points} points to user {user_id} for {action_type}")
            else:
                print(f"⚠️ Failed to add points: {response.status_code}")
    except Exception as e:
        print(f"⚠️ Failed to add points: {e}")

# Database setup - Uses DATABASE_URL from environment or defaults
engine = create_db_engine("skill_service")
SessionLocal = get_session_local(engine)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# Models - Now representing Skills shared by employees
class Skill(Base):
    __tablename__ = "skills"

    id = Column(Integer, primary_key=True, index=True)
    # Person who is sharing the skill
    employee_name = Column(String(255), nullable=False)
    mobile_number = Column(String(20), nullable=False)
    email = Column(String(255), nullable=True)
    # Skill details
    skill_name = Column(String(255), nullable=False, index=True)
    skill_description = Column(Text, nullable=False)
    experience_level = Column(String(50), default="Intermediate")  # Beginner, Intermediate, Expert
    years_of_experience = Column(Integer, default=1)
    category = Column(String(100), nullable=True)
    # Additional info
    linkedin_profile = Column(String(500), nullable=True)
    availability = Column(String(255), default="Weekends")  # Weekdays, Weekends, Flexible
    preferred_mode = Column(String(50), default="Online")  # Online, Offline, Both
    # Metadata
    user_id = Column(Integer, nullable=True)  # Optional: link to registered user
    is_active = Column(Integer, default=1)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())


# Schemas
class SkillSubmit(BaseModel):
    employee_name: str = Field(..., min_length=2, max_length=255)
    mobile_number: str = Field(..., min_length=10, max_length=15)
    email: Optional[str] = None
    skill_name: str = Field(..., min_length=2, max_length=255)
    skill_description: str = Field(..., min_length=10)
    experience_level: Optional[str] = "Intermediate"
    years_of_experience: Optional[int] = 1
    category: Optional[str] = None
    linkedin_profile: Optional[str] = None
    availability: Optional[str] = "Flexible"
    preferred_mode: Optional[str] = "Online"


class SkillResponse(BaseModel):
    id: int
    employee_name: str
    mobile_number: str
    email: Optional[str]
    skill_name: str
    skill_description: str
    experience_level: Optional[str]
    years_of_experience: Optional[int]
    category: Optional[str]
    linkedin_profile: Optional[str]
    availability: Optional[str]
    preferred_mode: Optional[str]
    is_active: int
    created_at: datetime

    class Config:
        from_attributes = True


# ============ PROBLEM MODEL ============
class Problem(Base):
    __tablename__ = "problems"

    id = Column(Integer, primary_key=True, index=True)
    # Person who is sharing the problem
    user_name = Column(String(255), nullable=False)
    mobile_number = Column(String(20), nullable=False)
    email = Column(String(255), nullable=True)
    # Problem details
    tool_name = Column(String(255), nullable=False, index=True)  # e.g., Jenkins, GitHub Actions
    problem_description = Column(Text, nullable=False)
    category = Column(String(100), nullable=True)
    # Status
    status = Column(String(50), default="Open")  # Open, In Progress, Solved
    solved_by = Column(String(255), nullable=True)
    # Metadata
    user_id = Column(Integer, nullable=True)
    is_active = Column(Integer, default=1)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())


# Problem Schemas
class ProblemSubmit(BaseModel):
    user_name: str = Field(..., min_length=2, max_length=255)
    mobile_number: str = Field(..., min_length=10, max_length=15)
    email: Optional[str] = None
    tool_name: str = Field(..., min_length=2, max_length=255)
    problem_description: str = Field(..., min_length=10)
    category: Optional[str] = None


class ProblemResponse(BaseModel):
    id: int
    user_name: str
    mobile_number: str
    email: Optional[str]
    tool_name: str
    problem_description: str
    category: Optional[str]
    status: str
    solved_by: Optional[str]
    is_active: int
    created_at: datetime

    class Config:
        from_attributes = True


# Create tables AFTER models are defined
try:
    Base.metadata.create_all(bind=engine)
    print("✅ [Skill Service] Database tables created/verified")
except Exception as e:
    print(f"⚠️ [Skill Service] Database setup: {e}")


# FastAPI app
app = FastAPI(
    title="Skill Service",
    description="Skill sharing and listing microservice - Connect with skilled employees",
    version="2.0.0",
    docs_url="/docs"
)

# CORS
origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:5173,http://localhost:3000").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for skill sharing
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Endpoints
@app.get("/")
def root():
    return {"service": "Skill Service", "status": "running", "version": "2.0.0"}


@app.get("/health")
def health_check():
    return {"status": "healthy", "service": "skill"}


@app.get("/skills", response_model=List[SkillResponse])
def get_all_skills(
    skip: int = 0,
    limit: int = 100,
    category: Optional[str] = None,
    search: Optional[str] = None,
    db = Depends(get_db)
):
    """Get all active skills - Public endpoint"""
    query = db.query(Skill).filter(Skill.is_active == 1)
    
    if category:
        query = query.filter(Skill.category == category)
    
    if search:
        search_term = f"%{search}%"
        query = query.filter(
            (Skill.skill_name.ilike(search_term)) |
            (Skill.skill_description.ilike(search_term)) |
            (Skill.employee_name.ilike(search_term))
        )
    
    # Order by newest first (appending mode - newest at top)
    skills = query.order_by(Skill.created_at.desc()).offset(skip).limit(limit).all()
    return skills


@app.get("/skills/{skill_id}", response_model=SkillResponse)
def get_skill(skill_id: int, db = Depends(get_db)):
    """Get a specific skill by ID"""
    skill = db.query(Skill).filter(
        Skill.id == skill_id,
        Skill.is_active == 1
    ).first()
    
    if not skill:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Skill not found"
        )
    
    return skill


@app.post("/skills", response_model=SkillResponse, status_code=status.HTTP_201_CREATED)
async def submit_skill(
    skill_data: SkillSubmit,
    background_tasks: BackgroundTasks,
    db = Depends(get_db),
    user_id: int = Depends(get_current_user_id)
):
    """Submit a new skill - Requires login - Earns +40 points"""
    
    # Auto-detect category if not provided
    category = skill_data.category
    if not category:
        skill_lower = skill_data.skill_name.lower()
        if any(x in skill_lower for x in ['docker', 'kubernetes', 'k8s', 'jenkins', 'ansible', 'terraform', 'ci/cd', 'devops']):
            category = "DevOps"
        elif any(x in skill_lower for x in ['aws', 'azure', 'gcp', 'cloud']):
            category = "Cloud Computing"
        elif any(x in skill_lower for x in ['python', 'java', 'javascript', 'react', 'node', 'django', 'flask']):
            category = "Programming"
        elif any(x in skill_lower for x in ['linux', 'unix', 'shell', 'bash']):
            category = "System Administration"
        elif any(x in skill_lower for x in ['sql', 'mysql', 'postgres', 'mongodb', 'database']):
            category = "Databases"
        elif any(x in skill_lower for x in ['git', 'github', 'gitlab']):
            category = "Version Control"
        else:
            category = "Other"
    
    new_skill = Skill(
        employee_name=skill_data.employee_name,
        mobile_number=skill_data.mobile_number,
        email=skill_data.email,
        skill_name=skill_data.skill_name,
        skill_description=skill_data.skill_description,
        experience_level=skill_data.experience_level,
        years_of_experience=skill_data.years_of_experience,
        category=category,
        linkedin_profile=skill_data.linkedin_profile,
        availability=skill_data.availability,
        preferred_mode=skill_data.preferred_mode,
        user_id=user_id,
        is_active=1
    )
    
    db.add(new_skill)
    db.commit()
    db.refresh(new_skill)
    
    # Add points for sharing skill in background
    background_tasks.add_task(
        add_points_background,
        user_id,
        SKILL_SHARE_POINTS,
        "skill_shared"
    )
    
    return new_skill


@app.get("/skills/my/list", response_model=List[SkillResponse])
def get_my_skills(
    db = Depends(get_db),
    user_id: int = Depends(get_current_user_id)
):
    """Get skills submitted by current user"""
    skills = db.query(Skill).filter(
        Skill.user_id == user_id
    ).order_by(Skill.created_at.desc()).all()
    
    return skills


@app.put("/skills/{skill_id}", response_model=SkillResponse)
def update_skill(
    skill_id: int,
    skill_data: SkillSubmit,
    db = Depends(get_db),
    user_id: int = Depends(get_current_user_id)
):
    """Update a skill - Only owner can update"""
    skill = db.query(Skill).filter(
        Skill.id == skill_id,
        Skill.user_id == user_id
    ).first()
    
    if not skill:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Skill not found or you don't have permission to update"
        )
    
    # Update fields
    for field, value in skill_data.model_dump(exclude_unset=True).items():
        setattr(skill, field, value)
    
    db.commit()
    db.refresh(skill)
    
    return skill


@app.delete("/skills/{skill_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_skill(
    skill_id: int,
    db = Depends(get_db),
    user_id: int = Depends(get_current_user_id)
):
    """Delete a skill - Only owner can delete (soft delete)"""
    skill = db.query(Skill).filter(
        Skill.id == skill_id,
        Skill.user_id == user_id
    ).first()
    
    if not skill:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Skill not found or you don't have permission to delete"
        )
    
    # Soft delete
    skill.is_active = 0
    db.commit()
    
    return None


@app.get("/skills/categories/list", response_model=List[str])
def get_categories(db = Depends(get_db)):
    """Get all unique skill categories"""
    categories = db.query(Skill.category).filter(
        Skill.is_active == 1,
        Skill.category.isnot(None)
    ).distinct().all()
    return [cat[0] for cat in categories if cat[0]]


# Keep backward compatibility with /courses endpoints
@app.get("/courses", response_model=List[SkillResponse])
def get_all_courses(
    skip: int = 0,
    limit: int = 100,
    category: Optional[str] = None,
    db = Depends(get_db)
):
    """Backward compatible - redirects to skills"""
    return get_all_skills(skip=skip, limit=limit, category=category, db=db)


@app.get("/courses/{course_id}", response_model=SkillResponse)
def get_course(course_id: int, db = Depends(get_db)):
    """Backward compatible - redirects to skills"""
    return get_skill(course_id, db=db)


@app.get("/courses/categories/list", response_model=List[str])
def get_course_categories(db = Depends(get_db)):
    """Backward compatible - redirects to skills"""
    return get_categories(db=db)


# ============ PROBLEM ENDPOINTS ============
@app.get("/problems", response_model=List[ProblemResponse])
def get_all_problems(
    skip: int = 0,
    limit: int = 100,
    status_filter: Optional[str] = None,
    search: Optional[str] = None,
    db = Depends(get_db)
):
    """Get all active problems - Public endpoint"""
    query = db.query(Problem).filter(Problem.is_active == 1)
    
    if status_filter:
        query = query.filter(Problem.status == status_filter)
    
    if search:
        search_term = f"%{search}%"
        query = query.filter(
            (Problem.tool_name.ilike(search_term)) |
            (Problem.problem_description.ilike(search_term)) |
            (Problem.user_name.ilike(search_term))
        )
    
    # Order by newest first
    problems = query.order_by(Problem.created_at.desc()).offset(skip).limit(limit).all()
    return problems


@app.get("/problems/{problem_id}", response_model=ProblemResponse)
def get_problem(problem_id: int, db = Depends(get_db)):
    """Get a specific problem by ID"""
    problem = db.query(Problem).filter(
        Problem.id == problem_id,
        Problem.is_active == 1
    ).first()
    
    if not problem:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Problem not found"
        )
    
    return problem


@app.post("/problems", response_model=ProblemResponse, status_code=status.HTTP_201_CREATED)
def submit_problem(
    problem_data: ProblemSubmit,
    db = Depends(get_db),
    user_id: int = Depends(get_current_user_id)
):
    """Submit a new problem - Requires login"""
    
    # Auto-detect category if not provided
    category = problem_data.category
    if not category:
        tool_lower = problem_data.tool_name.lower()
        if any(x in tool_lower for x in ['docker', 'kubernetes', 'k8s', 'jenkins', 'ansible', 'terraform', 'ci/cd', 'devops', 'argocd']):
            category = "DevOps"
        elif any(x in tool_lower for x in ['aws', 'azure', 'gcp', 'cloud', 's3', 'ec2', 'lambda']):
            category = "Cloud Computing"
        elif any(x in tool_lower for x in ['python', 'java', 'javascript', 'react', 'node', 'django', 'flask', 'spring']):
            category = "Programming"
        elif any(x in tool_lower for x in ['linux', 'unix', 'shell', 'bash', 'ubuntu', 'centos']):
            category = "System Administration"
        elif any(x in tool_lower for x in ['sql', 'mysql', 'postgres', 'mongodb', 'database', 'redis']):
            category = "Databases"
        elif any(x in tool_lower for x in ['git', 'github', 'gitlab', 'bitbucket']):
            category = "Version Control"
        else:
            category = "Other"
    
    new_problem = Problem(
        user_name=problem_data.user_name,
        mobile_number=problem_data.mobile_number,
        email=problem_data.email,
        tool_name=problem_data.tool_name,
        problem_description=problem_data.problem_description,
        category=category,
        status="Open",
        user_id=user_id,
        is_active=1
    )
    
    db.add(new_problem)
    db.commit()
    db.refresh(new_problem)
    
    return new_problem


@app.get("/problems/my/list", response_model=List[ProblemResponse])
def get_my_problems(
    db = Depends(get_db),
    user_id: int = Depends(get_current_user_id)
):
    """Get problems submitted by current user"""
    problems = db.query(Problem).filter(
        Problem.user_id == user_id
    ).order_by(Problem.created_at.desc()).all()
    
    return problems


@app.put("/problems/{problem_id}/status")
async def update_problem_status(
    problem_id: int,
    new_status: str,
    background_tasks: BackgroundTasks,
    solved_by: Optional[str] = None,
    db = Depends(get_db),
    user_id: int = Depends(get_current_user_id)
):
    """Update problem status - Earns +60 points when solved"""
    problem = db.query(Problem).filter(
        Problem.id == problem_id,
        Problem.is_active == 1
    ).first()
    
    if not problem:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Problem not found"
        )
    
    old_status = problem.status
    problem.status = new_status
    if solved_by:
        problem.solved_by = solved_by
    
    db.commit()
    db.refresh(problem)
    
    # Add points if problem is being marked as solved/resolved
    if new_status.lower() in ["solved", "resolved"] and old_status.lower() not in ["solved", "resolved"]:
        background_tasks.add_task(
            add_points_background,
            user_id,
            PROBLEM_SOLVE_POINTS,
            "problem_solved"
        )
    
    return problem


@app.delete("/problems/{problem_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_problem(
    problem_id: int,
    db = Depends(get_db),
    user_id: int = Depends(get_current_user_id)
):
    """Delete a problem - Only owner can delete (soft delete)"""
    problem = db.query(Problem).filter(
        Problem.id == problem_id,
        Problem.user_id == user_id
    ).first()
    
    if not problem:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Problem not found or you don't have permission to delete"
        )
    
    # Soft delete
    problem.is_active = 0
    db.commit()
    
    return None


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8002)

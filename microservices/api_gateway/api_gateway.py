"""
API GATEWAY
Central entry point for all client requests
Routes requests to appropriate microservices
Port: 8000

Skill-Hub Platform - Connect with skilled employees
"""
from fastapi import FastAPI, Request, HTTPException, status, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import httpx
import os
import sys
from typing import Optional
from dotenv import load_dotenv

sys.path.append(os.path.join(os.path.dirname(__file__), '..'))
from shared.http_client import ServiceClient

load_dotenv()

# Service URLs - Only essential services
AUTH_SERVICE_URL = os.getenv("AUTH_SERVICE_URL", "http://localhost:8001")
SKILL_SERVICE_URL = os.getenv("COURSE_SERVICE_URL", "http://localhost:8002")  # Renamed to skill
USER_SERVICE_URL = os.getenv("USER_SERVICE_URL", "http://localhost:8005")
NOTIFICATION_SERVICE_URL = os.getenv("NOTIFICATION_SERVICE_URL", "http://localhost:8006")

# FastAPI app
app = FastAPI(
    title="Skill-Hub API Gateway",
    description="Central API Gateway for Skill-Hub - Connect with Skilled Employees",
    version="2.0.0",
    docs_url="/docs"
)

# CORS - Allow all for skill sharing platform
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


async def forward_request(
    request: Request,
    service_url: str,
    path: str,
    method: str = None
):
    """
    Forward HTTP request to a microservice
    """
    method = method or request.method
    
    # Get authorization header
    headers = {}
    if "authorization" in request.headers:
        headers["authorization"] = request.headers["authorization"]
    headers["content-type"] = "application/json"
    
    # Get request body for POST/PUT
    body = None
    if method in ["POST", "PUT", "PATCH"]:
        try:
            body = await request.json()
        except:
            body = None
    
    # Get query parameters
    params = dict(request.query_params)
    
    # Make request to microservice
    async with httpx.AsyncClient(timeout=30.0) as client:
        try:
            response = await client.request(
                method=method,
                url=f"{service_url}{path}",
                headers=headers,
                json=body,
                params=params
            )
            
            # Return response
            if response.status_code == 204:
                return JSONResponse(content=None, status_code=204)
            
            return JSONResponse(
                content=response.json() if response.text else None,
                status_code=response.status_code
            )
        except httpx.HTTPStatusError as e:
            raise HTTPException(status_code=e.response.status_code, detail=str(e))
        except Exception as e:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail=f"Service unavailable: {str(e)}"
            )


# Root endpoints
@app.get("/")
def root():
    return {
        "service": "Skill-Hub API Gateway",
        "version": "2.0.0",
        "status": "running",
        "description": "Connect with skilled employees - Share and discover skills",
        "services": {
            "auth": AUTH_SERVICE_URL,
            "skills": SKILL_SERVICE_URL,
            "user": USER_SERVICE_URL,
            "notification": NOTIFICATION_SERVICE_URL
        }
    }


@app.get("/health")
async def health_check():
    """Check health of all microservices"""
    services = {
        "auth": AUTH_SERVICE_URL,
        "skills": SKILL_SERVICE_URL,
        "user": USER_SERVICE_URL,
        "notification": NOTIFICATION_SERVICE_URL
    }
    
    health_status = {"gateway": "healthy", "services": {}}
    
    async with httpx.AsyncClient(timeout=5.0) as client:
        for service_name, service_url in services.items():
            try:
                response = await client.get(f"{service_url}/health")
                health_status["services"][service_name] = "healthy" if response.status_code == 200 else "unhealthy"
            except:
                health_status["services"][service_name] = "unreachable"
    
    return health_status


# ============ AUTH SERVICE ROUTES ============
@app.post("/api/auth/send-otp")
async def send_otp(request: Request):
    """Forward OTP sending to Auth Service"""
    return await forward_request(request, AUTH_SERVICE_URL, "/send-otp")


@app.post("/api/auth/verify-otp")
async def verify_otp(request: Request):
    """Forward OTP verification to Auth Service"""
    return await forward_request(request, AUTH_SERVICE_URL, "/verify-otp")


@app.post("/api/auth/register")
async def register(request: Request):
    """Forward registration to Auth Service"""
    return await forward_request(request, AUTH_SERVICE_URL, "/register")


@app.post("/api/auth/login")
async def login(request: Request):
    """Forward login to Auth Service"""
    return await forward_request(request, AUTH_SERVICE_URL, "/login")


@app.get("/api/auth/me")
async def get_current_user(request: Request):
    """Forward user verification to Auth Service"""
    return await forward_request(request, AUTH_SERVICE_URL, "/verify")


# ============ POINTS & LEADERBOARD ROUTES ============
@app.get("/api/leaderboard")
async def get_leaderboard(request: Request):
    """Get the leaderboard of top contributors"""
    return await forward_request(request, AUTH_SERVICE_URL, "/leaderboard")


@app.get("/api/points/{user_id}")
async def get_user_points(request: Request, user_id: int):
    """Get points and stats for a specific user"""
    return await forward_request(request, AUTH_SERVICE_URL, f"/points/{user_id}")


@app.post("/api/points/add")
async def add_points(request: Request):
    """Add points to a user"""
    return await forward_request(request, AUTH_SERVICE_URL, "/points/add")


@app.post("/api/points/convert")
async def convert_points(request: Request):
    """Get conversion rate for points to INR"""
    return await forward_request(request, AUTH_SERVICE_URL, "/points/convert")


@app.post("/api/points/redeem/{user_id}")
async def redeem_points(request: Request, user_id: int):
    """Redeem points for INR"""
    return await forward_request(request, AUTH_SERVICE_URL, f"/points/redeem/{user_id}")


# ============ SKILL SERVICE ROUTES ============
@app.get("/api/skills")
async def get_skills(request: Request):
    """Get all skills - Public endpoint"""
    return await forward_request(request, SKILL_SERVICE_URL, "/skills")


@app.get("/api/skills/{skill_id}")
async def get_skill(request: Request, skill_id: int):
    """Get a specific skill"""
    return await forward_request(request, SKILL_SERVICE_URL, f"/skills/{skill_id}")


@app.post("/api/skills")
async def submit_skill(request: Request):
    """Submit a new skill - Requires login"""
    return await forward_request(request, SKILL_SERVICE_URL, "/skills")


@app.get("/api/skills/my/list")
async def get_my_skills(request: Request):
    """Get skills submitted by current user"""
    return await forward_request(request, SKILL_SERVICE_URL, "/skills/my/list")


@app.put("/api/skills/{skill_id}")
async def update_skill(request: Request, skill_id: int):
    """Update a skill - Only owner"""
    return await forward_request(request, SKILL_SERVICE_URL, f"/skills/{skill_id}")


@app.delete("/api/skills/{skill_id}")
async def delete_skill(request: Request, skill_id: int):
    """Delete a skill - Only owner"""
    return await forward_request(request, SKILL_SERVICE_URL, f"/skills/{skill_id}")


@app.get("/api/skills/categories/list")
async def get_skill_categories(request: Request):
    """Get all skill categories"""
    return await forward_request(request, SKILL_SERVICE_URL, "/skills/categories/list")


# ============ BACKWARD COMPATIBLE COURSE ROUTES ============
# Keep these for backward compatibility with frontend
@app.get("/api/courses")
async def get_courses(request: Request):
    """Forward to Skill Service (backward compatible)"""
    return await forward_request(request, SKILL_SERVICE_URL, "/courses")


@app.get("/api/courses/{course_id}")
async def get_course(request: Request, course_id: int):
    """Forward to Skill Service (backward compatible)"""
    return await forward_request(request, SKILL_SERVICE_URL, f"/courses/{course_id}")


@app.get("/api/courses/categories/list")
async def get_categories(request: Request):
    """Forward to Skill Service (backward compatible)"""
    return await forward_request(request, SKILL_SERVICE_URL, "/courses/categories/list")


# ============ USER SERVICE ROUTES ============
@app.get("/api/users/me")
async def get_user_profile(request: Request):
    """Forward to User Service"""
    return await forward_request(request, USER_SERVICE_URL, "/me")


@app.get("/api/users/dashboard")
async def get_dashboard(request: Request):
    """Forward to User Service (dashboard)"""
    return await forward_request(request, USER_SERVICE_URL, "/dashboard")


# ============ NOTIFICATION SERVICE ROUTES ============
@app.post("/api/notifications")
async def create_notification(request: Request):
    """Forward to Notification Service"""
    return await forward_request(request, NOTIFICATION_SERVICE_URL, "/notifications")


@app.get("/api/notifications")
async def get_notifications(request: Request):
    """Forward to Notification Service"""
    return await forward_request(request, NOTIFICATION_SERVICE_URL, "/notifications")


@app.get("/api/notifications/unread")
async def get_unread_notifications(request: Request):
    """Forward to Notification Service"""
    return await forward_request(request, NOTIFICATION_SERVICE_URL, "/notifications/unread")


@app.put("/api/notifications/{notification_id}/read")
async def mark_notification_read(request: Request, notification_id: int):
    """Forward to Notification Service"""
    return await forward_request(request, NOTIFICATION_SERVICE_URL, f"/notifications/{notification_id}/read")


# ============ PROBLEM SERVICE ROUTES ============
@app.get("/api/problems")
async def get_problems(request: Request):
    """Get all problems - Public endpoint"""
    return await forward_request(request, SKILL_SERVICE_URL, "/problems")


@app.get("/api/problems/{problem_id}")
async def get_problem(request: Request, problem_id: int):
    """Get a specific problem"""
    return await forward_request(request, SKILL_SERVICE_URL, f"/problems/{problem_id}")


@app.post("/api/problems")
async def submit_problem(request: Request):
    """Submit a new problem - Requires login"""
    return await forward_request(request, SKILL_SERVICE_URL, "/problems")


@app.get("/api/problems/my/list")
async def get_my_problems(request: Request):
    """Get problems submitted by current user"""
    return await forward_request(request, SKILL_SERVICE_URL, "/problems/my/list")


@app.put("/api/problems/{problem_id}/status")
async def update_problem_status(request: Request, problem_id: int):
    """Update problem status"""
    return await forward_request(request, SKILL_SERVICE_URL, f"/problems/{problem_id}/status")


@app.delete("/api/problems/{problem_id}")
async def delete_problem(request: Request, problem_id: int):
    """Delete a problem - Only owner"""
    return await forward_request(request, SKILL_SERVICE_URL, f"/problems/{problem_id}")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

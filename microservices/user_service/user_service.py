"""
USER SERVICE - Microservice 5
Handles: User profiles and user-related data aggregation
Port: 8005
Database: None (aggregates data from other services)
"""
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import os
import sys
from dotenv import load_dotenv

sys.path.append(os.path.join(os.path.dirname(__file__), '..'))
from shared.auth_middleware import verify_token, get_current_user_id
from shared.http_client import ServiceClient

load_dotenv()


# Schemas
class UserProfile(BaseModel):
    id: int
    email: str
    full_name: str
    role: str


class EnrolledCourse(BaseModel):
    enrollment_id: int
    course_id: int
    enrolled_at: str
    progress: int
    course_title: str
    course_price: float
    course_instructor: str


# FastAPI app
app = FastAPI(
    title="User Service",
    description="User profile and data aggregation microservice",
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

# Service clients
auth_client = ServiceClient("auth")
course_client = ServiceClient("course")
order_client = ServiceClient("order")
booking_client = ServiceClient("booking")


# Endpoints
@app.get("/")
def root():
    return {"service": "User Service", "status": "running", "version": "1.0.0"}


@app.get("/health")
def health_check():
    return {"status": "healthy", "service": "user"}


@app.get("/me")
async def get_current_user_profile(user_id: int = Depends(get_current_user_id)):
    """Get current user profile from Auth Service"""
    try:
        user_data = await auth_client.get(f"/users/{user_id}")
        return user_data
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )


@app.get("/my-courses")
async def get_my_courses_with_details(user_id: int = Depends(get_current_user_id)):
    """
    Get user's enrolled courses with full course details
    Aggregates data from Order Service and Course Service
    """
    try:
        # Get enrollments from Order Service
        enrollments = await order_client.get("/enrollments")
        
        # Fetch course details for each enrollment
        enriched_courses = []
        for enrollment in enrollments:
            try:
                course = await course_client.get(f"/courses/{enrollment['course_id']}")
                enriched_courses.append({
                    "enrollment_id": enrollment['id'],
                    "course_id": enrollment['course_id'],
                    "enrolled_at": enrollment['enrolled_at'],
                    "progress": enrollment['progress'],
                    "course_title": course['title'],
                    "course_description": course['description'],
                    "course_price": course['price'],
                    "course_instructor": course['instructor'],
                    "course_thumbnail": course.get('thumbnail'),
                    "course_category": course.get('category'),
                    "course_level": course.get('level')
                })
            except Exception:
                continue
        
        return enriched_courses
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error fetching courses: {str(e)}"
        )


@app.get("/my-bookings")
async def get_my_bookings_with_details(user_id: int = Depends(get_current_user_id)):
    """
    Get user's bookings with course details
    Aggregates data from Booking Service and Course Service
    """
    try:
        # Get bookings from Booking Service
        bookings = await booking_client.get("/bookings")
        
        # Fetch course details for each booking
        enriched_bookings = []
        for booking in bookings:
            try:
                course = await course_client.get(f"/courses/{booking['course_id']}")
                enriched_bookings.append({
                    **booking,
                    "course_title": course['title'],
                    "course_instructor": course['instructor']
                })
            except Exception:
                enriched_bookings.append(booking)
        
        return enriched_bookings
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error fetching bookings: {str(e)}"
        )


@app.get("/dashboard")
async def get_user_dashboard(user_id: int = Depends(get_current_user_id)):
    """
    Get comprehensive dashboard data for user
    Aggregates data from all services
    """
    try:
        # Parallel fetch (in production, use asyncio.gather for better performance)
        user_profile = await auth_client.get(f"/users/{user_id}")
        enrollments = await order_client.get("/enrollments")
        orders = await order_client.get("/orders")
        bookings = await booking_client.get("/bookings")
        
        return {
            "profile": user_profile,
            "stats": {
                "total_courses": len(enrollments),
                "total_orders": len(orders),
                "total_bookings": len(bookings),
                "avg_progress": sum([e['progress'] for e in enrollments]) / len(enrollments) if enrollments else 0
            },
            "recent_enrollments": enrollments[:5],
            "recent_orders": orders[:5],
            "upcoming_bookings": bookings[:5]
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error fetching dashboard data: {str(e)}"
        )


@app.get("/activity-history")
async def get_activity_history(user_id: int = Depends(get_current_user_id)):
    """
    Get complete activity history for user
    Combines orders, enrollments, bookings, and one-to-one connects
    Returns chronological timeline of all user actions
    """
    try:
        import asyncio
        from datetime import datetime
        
        # Fetch all data in parallel
        orders_task = order_client.get("/orders")
        enrollments_task = order_client.get("/enrollments")
        bookings_task = booking_client.get("/bookings")
        
        orders, enrollments, bookings = await asyncio.gather(
            orders_task, enrollments_task, bookings_task,
            return_exceptions=True
        )
        
        # Handle exceptions
        if isinstance(orders, Exception):
            orders = []
        if isinstance(enrollments, Exception):
            enrollments = []
        if isinstance(bookings, Exception):
            bookings = []
        
        # Build activity timeline
        activities = []
        
        # Add orders as activities
        for order in orders:
            try:
                activities.append({
                    "id": f"order_{order['id']}",
                    "type": "course_enrollment",
                    "title": f"Enrolled in {len(order.get('order_items', []))} course(s)",
                    "description": f"Order #{order['id']} - {order.get('status', 'pending')}",
                    "amount": order.get('total_amount', 0),
                    "date": order.get('created_at', order.get('updated_at')),
                    "status": order.get('status', 'pending'),
                    "details": {
                        "order_id": order['id'],
                        "items": order.get('order_items', []),
                        "payment_method": order.get('payment_method', 'N/A')
                    }
                })
            except Exception:
                continue
        
        # Add enrollments as activities
        for enrollment in enrollments:
            try:
                course = await course_client.get(f"/courses/{enrollment['course_id']}")
                activities.append({
                    "id": f"enrollment_{enrollment['id']}",
                    "type": "course_enrollment",
                    "title": f"Enrolled in {course.get('title', 'Course')}",
                    "description": f"Progress: {enrollment.get('progress', 0)}%",
                    "amount": course.get('price', 0),
                    "date": enrollment.get('enrolled_at', enrollment.get('created_at')),
                    "status": "enrolled",
                    "details": {
                        "course_id": enrollment['course_id'],
                        "course_title": course.get('title'),
                        "progress": enrollment.get('progress', 0)
                    }
                })
            except Exception:
                continue
        
        # Add bookings as activities
        for booking in bookings:
            try:
                course = await course_client.get(f"/courses/{booking['course_id']}")
                time_slot = booking.get('time_slot', {})
                start_time = time_slot.get('start_time') if isinstance(time_slot, dict) else None
                
                activities.append({
                    "id": f"booking_{booking['id']}",
                    "type": "time_slot_booking",
                    "title": f"Booked session for {course.get('title', 'Course')}",
                    "description": f"Session: {booking.get('session_status', 'pending')}",
                    "amount": 0,  # Bookings are part of course enrollment
                    "date": booking.get('created_at', booking.get('started_at')),
                    "status": booking.get('session_status', 'pending'),
                    "details": {
                        "booking_id": booking['id'],
                        "course_id": booking['course_id'],
                        "course_title": course.get('title'),
                        "start_time": start_time,
                        "session_status": booking.get('session_status', 'pending')
                    }
                })
            except Exception:
                continue
        
        # Sort by date (most recent first)
        activities.sort(key=lambda x: x['date'] or '', reverse=True)
        
        return {
            "activities": activities,
            "total_activities": len(activities),
            "summary": {
                "total_enrollments": len(enrollments),
                "total_orders": len(orders),
                "total_bookings": len(bookings),
                "total_one_to_one": len([a for a in activities if a.get('type') == 'one_to_one_connect'])
            }
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error fetching activity history: {str(e)}"
        )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8005)

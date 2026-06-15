"""
NOTIFICATION SERVICE - Microservice 6
Handles: Email notifications, SMS, push notifications, in-app alerts
Port: 8006
Database: notification_service
"""
from fastapi import FastAPI, Depends, HTTPException, status, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import Column, Integer, String, DateTime, Text, Enum as SQLEnum
from sqlalchemy.sql import func
from pydantic import BaseModel, EmailStr
from typing import List, Optional
from datetime import datetime
import os
import sys
from dotenv import load_dotenv
import enum

sys.path.append(os.path.join(os.path.dirname(__file__), '..'))
from shared.database import create_db_engine, get_session_local, Base
from shared.auth_middleware import verify_token, get_current_user_id

load_dotenv()

# Database setup
engine = create_db_engine("notification_service")
SessionLocal = get_session_local(engine)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# Models
class NotificationType(str, enum.Enum):
    EMAIL = "email"
    SMS = "sms"
    PUSH = "push"
    IN_APP = "in_app"


class NotificationStatus(str, enum.Enum):
    PENDING = "pending"
    SENT = "sent"
    FAILED = "failed"
    READ = "read"


class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, nullable=False, index=True)
    type = Column(SQLEnum(NotificationType), nullable=False)
    title = Column(String(255), nullable=False)
    message = Column(Text, nullable=False)
    status = Column(SQLEnum(NotificationStatus), default=NotificationStatus.PENDING)
    recipient = Column(String(255))  # email/phone
    extra_data = Column(Text)  # JSON data
    sent_at = Column(DateTime(timezone=True))
    read_at = Column(DateTime(timezone=True))
    created_at = Column(DateTime(timezone=True), server_default=func.now())


Base.metadata.create_all(bind=engine)


# Schemas
class NotificationCreate(BaseModel):
    user_id: int
    type: NotificationType
    title: str
    message: str
    recipient: Optional[str] = None
    extra_data: Optional[str] = None


class NotificationResponse(BaseModel):
    id: int
    user_id: int
    type: NotificationType
    title: str
    message: str
    status: NotificationStatus
    recipient: Optional[str]
    sent_at: Optional[datetime]
    read_at: Optional[datetime]
    created_at: datetime

    class Config:
        from_attributes = True


# FastAPI app
app = FastAPI(
    title="Notification Service",
    description="Email, SMS, Push notification microservice",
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


# Helper functions
def send_email(recipient: str, subject: str, body: str, html_body: Optional[str] = None):
    """Send email using SMTP"""
    import smtplib
    from email.mime.text import MIMEText
    from email.mime.multipart import MIMEMultipart
    
    try:
        # Email configuration from environment variables
        smtp_server = os.getenv("SMTP_SERVER", "smtp.gmail.com")
        smtp_port = int(os.getenv("SMTP_PORT", "587"))
        smtp_user = os.getenv("SMTP_USER", "")
        smtp_password = os.getenv("SMTP_PASSWORD", "")
        from_email = os.getenv("FROM_EMAIL", smtp_user or "noreply@realdevopstalk.com")
        
        # If no SMTP credentials, just log (for development)
        if not smtp_user or not smtp_password:
            print(f"📧 EMAIL (simulated) to {recipient}: {subject}")
            print(f"   Body: {body[:100]}...")
            return True
        
        # Create message
        msg = MIMEMultipart('alternative')
        msg['From'] = from_email
        msg['To'] = recipient
        msg['Subject'] = subject
        
        # Add text and HTML parts
        text_part = MIMEText(body, 'plain')
        msg.attach(text_part)
        
        if html_body:
            html_part = MIMEText(html_body, 'html')
            msg.attach(html_part)
        
        # Send email
        with smtplib.SMTP(smtp_server, smtp_port) as server:
            server.starttls()
            server.login(smtp_user, smtp_password)
            server.send_message(msg)
        
        print(f"✅ Email sent to {recipient}: {subject}")
        return True
    except Exception as e:
        print(f"❌ Failed to send email to {recipient}: {e}")
        # Don't fail the request if email fails
        return False


def send_sms(phone: str, message: str):
    """Send SMS - integrate with Twilio, etc."""
    # TODO: Implement actual SMS sending
    print(f"📱 SMS to {phone}: {message}")
    return True


async def process_notification(notification: Notification, db):
    """Background task to send notification"""
    try:
        if notification.type == NotificationType.EMAIL:
            # Check if message contains HTML
            html_body = None
            if notification.extra_data:
                import json
                try:
                    extra_data = json.loads(notification.extra_data)
                    html_body = extra_data.get('html_body')
                except:
                    pass
            
            send_email(notification.recipient, notification.title, notification.message, html_body)
        elif notification.type == NotificationType.SMS:
            send_sms(notification.recipient, notification.message)
        
        notification.status = NotificationStatus.SENT
        notification.sent_at = datetime.now()
        db.commit()
    except Exception as e:
        notification.status = NotificationStatus.FAILED
        db.commit()
        print(f"❌ Notification failed: {e}")


# Endpoints
@app.get("/")
def root():
    return {"service": "Notification Service", "status": "running", "version": "1.0.0"}


@app.get("/health")
def health_check():
    return {"status": "healthy", "service": "notification"}


@app.post("/notifications", response_model=NotificationResponse, status_code=status.HTTP_201_CREATED)
async def create_notification(
    notification_data: NotificationCreate,
    background_tasks: BackgroundTasks,
    db = Depends(get_db)
):
    """Create and send a notification"""
    notification = Notification(**notification_data.model_dump())
    db.add(notification)
    db.commit()
    db.refresh(notification)
    
    # Send notification in background
    background_tasks.add_task(process_notification, notification, db)
    
    return notification


@app.get("/notifications", response_model=List[NotificationResponse])
def get_user_notifications(
    user_id: int = Depends(get_current_user_id),
    db = Depends(get_db)
):
    """Get all notifications for user"""
    notifications = db.query(Notification).filter(
        Notification.user_id == user_id
    ).order_by(Notification.created_at.desc()).all()
    
    return notifications


@app.get("/notifications/unread", response_model=List[NotificationResponse])
def get_unread_notifications(
    user_id: int = Depends(get_current_user_id),
    db = Depends(get_db)
):
    """Get unread notifications for user"""
    notifications = db.query(Notification).filter(
        Notification.user_id == user_id,
        Notification.read_at.is_(None)
    ).order_by(Notification.created_at.desc()).all()
    
    return notifications


@app.put("/notifications/{notification_id}/read")
def mark_as_read(
    notification_id: int,
    user_id: int = Depends(get_current_user_id),
    db = Depends(get_db)
):
    """Mark notification as read"""
    notification = db.query(Notification).filter(
        Notification.id == notification_id,
        Notification.user_id == user_id
    ).first()
    
    if not notification:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Notification not found"
        )
    
    notification.read_at = datetime.now()
    notification.status = NotificationStatus.READ
    db.commit()
    
    return {"message": "Notification marked as read"}


@app.post("/notifications/send-email")
async def send_email_notification(
    recipient: EmailStr,
    subject: str,
    body: str,
    user_id: int,
    background_tasks: BackgroundTasks,
    db = Depends(get_db)
):
    """Send email notification"""
    notification = Notification(
        user_id=user_id,
        type=NotificationType.EMAIL,
        title=subject,
        message=body,
        recipient=recipient
    )
    db.add(notification)
    db.commit()
    db.refresh(notification)
    
    background_tasks.add_task(process_notification, notification, db)
    
    return {"message": "Email notification queued", "id": notification.id}


@app.post("/notifications/booking-confirmation")
async def send_booking_confirmation(
    user_id: int,
    email: str,
    course_title: str,
    time_slot: str,
    background_tasks: BackgroundTasks,
    db = Depends(get_db)
):
    """Send booking confirmation email"""
    subject = f"Booking Confirmed: {course_title}"
    body = f"""
    Your booking has been confirmed!
    
    Course: {course_title}
    Time Slot: {time_slot}
    
    We'll send you a reminder before the session.
    
    Thank you for choosing us!
    """
    
    notification = Notification(
        user_id=user_id,
        type=NotificationType.EMAIL,
        title=subject,
        message=body,
        recipient=email
    )
    db.add(notification)
    db.commit()
    db.refresh(notification)
    
    background_tasks.add_task(process_notification, notification, db)
    
    return {"message": "Booking confirmation sent"}


@app.post("/notifications/order-confirmation")
async def send_order_confirmation(
    user_id: int,
    email: str,
    order_id: int,
    total_amount: float,
    background_tasks: BackgroundTasks,
    db = Depends(get_db)
):
    """Send order confirmation email"""
    subject = f"Order Confirmation #{order_id}"
    body = f"""
    Thank you for your purchase!
    
    Order ID: #{order_id}
    Total Amount: ${total_amount}
    
    Your courses are now available in your dashboard.
    
    Happy Learning!
    """
    
    notification = Notification(
        user_id=user_id,
        type=NotificationType.EMAIL,
        title=subject,
        message=body,
        recipient=email
    )
    db.add(notification)
    db.commit()
    db.refresh(notification)
    
    background_tasks.add_task(process_notification, notification, db)
    
    return {"message": "Order confirmation sent"}


@app.post("/notifications/welcome-email")
async def send_welcome_email(
    user_id: int,
    email: str,
    full_name: str,
    background_tasks: BackgroundTasks,
    db = Depends(get_db)
):
    """Send welcome email to new users - No auth required (called from auth service)"""
    import json
    
    subject = "Welcome to RealDevOps_Talk - Your Learning Journey Begins!"
    
    # Plain text version
    text_body = f"""
Welcome to RealDevOps_Talk, {full_name}!

We're thrilled to have you join our unique learning platform!

RealDevOps_Talk is a very unique learning platform where you can:
• Browse and purchase from our entire course list
• Get personalized one-on-one sessions with real employees who will guide you end-to-end
• Use our One-to-One Connect feature to resolve queries, seek help, or clarify any confusion

Our platform is designed to provide you with practical, real-world DevOps training that prepares you for success in production environments.

Get started by:
1. Exploring our courses
2. Purchasing the courses you're interested in
3. Booking your learning sessions
4. Using One-to-One Connect for any questions or support

We're here to help you succeed!

Happy Learning!
The RealDevOps_Talk Team
    """
    
    # HTML version
    html_body = f"""
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <style>
        body {{
            font-family: Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f4f4f4;
        }}
        .container {{
            background-color: #ffffff;
            border-radius: 10px;
            padding: 30px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }}
        .header {{
            background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
            color: white;
            padding: 20px;
            border-radius: 10px 10px 0 0;
            margin: -30px -30px 30px -30px;
            text-align: center;
        }}
        .header h1 {{
            margin: 0;
            font-size: 24px;
        }}
        .content {{
            margin: 20px 0;
        }}
        .feature-list {{
            background-color: #f8f9fa;
            padding: 20px;
            border-radius: 8px;
            margin: 20px 0;
        }}
        .feature-list ul {{
            list-style: none;
            padding: 0;
        }}
        .feature-list li {{
            padding: 10px 0;
            padding-left: 30px;
            position: relative;
        }}
        .feature-list li:before {{
            content: "✓";
            position: absolute;
            left: 0;
            color: #3b82f6;
            font-weight: bold;
            font-size: 18px;
        }}
        .cta-button {{
            display: inline-block;
            background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
            color: white;
            padding: 12px 30px;
            text-decoration: none;
            border-radius: 5px;
            margin: 20px 0;
            font-weight: bold;
        }}
        .footer {{
            margin-top: 30px;
            padding-top: 20px;
            border-top: 1px solid #eee;
            text-align: center;
            color: #666;
            font-size: 12px;
        }}
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>✨ Welcome to RealDevOps_Talk! ✨</h1>
        </div>
        
        <div class="content">
            <p>Hello <strong>{full_name}</strong>,</p>
            
            <p>We're thrilled to have you join our unique learning platform!</p>
            
            <p><strong>RealDevOps_Talk</strong> is a very unique learning platform where you can:</p>
            
            <div class="feature-list">
                <ul>
                    <li>Browse and purchase from our entire course list</li>
                    <li>Get personalized one-on-one sessions with real employees who will guide you end-to-end</li>
                    <li>Use our <strong>One-to-One Connect</strong> feature to resolve queries, seek help, or clarify any confusion</li>
                </ul>
            </div>
            
            <p>Our platform is designed to provide you with practical, real-world DevOps training that prepares you for success in production environments.</p>
            
            <p><strong>Get started by:</strong></p>
            <ol>
                <li>Exploring our courses</li>
                <li>Purchasing the courses you're interested in</li>
                <li>Booking your learning sessions</li>
                <li>Using One-to-One Connect for any questions or support</li>
            </ol>
            
            <p style="text-align: center;">
                <a href="http://localhost:5173/courses" class="cta-button">Explore Courses</a>
            </p>
            
            <p>We're here to help you succeed!</p>
            
            <p>Happy Learning!<br>
            <strong>The RealDevOps_Talk Team</strong></p>
        </div>
        
        <div class="footer">
            <p>RealDevOps_Talk - Learn from Real Experience</p>
            <p>Email: realdevopstalk@gmail.com | WhatsApp: +91 8013274348</p>
        </div>
    </div>
</body>
</html>
    """
    
    # Store HTML in extra_data
    extra_data_json = json.dumps({"html_body": html_body})
    
    notification = Notification(
        user_id=user_id,
        type=NotificationType.EMAIL,
        title=subject,
        message=text_body,
        recipient=email,
        extra_data=extra_data_json
    )
    db.add(notification)
    db.commit()
    db.refresh(notification)
    
    background_tasks.add_task(process_notification, notification, db)
    
    return {"message": "Welcome email sent", "id": notification.id}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8006)

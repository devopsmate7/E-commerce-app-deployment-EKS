"""
Shared database configuration
Each microservice will use this to connect to its own database
"""
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import os
from dotenv import load_dotenv

load_dotenv()

Base = declarative_base()


def create_db_engine(service_name: str):
    """
    Create database engine for a specific service
    Each service should have its own database (microservices best practice)
    """
    # First try DATABASE_URL (set by docker-compose)
    db_url = os.getenv("DATABASE_URL")
    
    # Then try service-specific env var
    if not db_url:
        db_url = os.getenv(f"{service_name.upper()}_DATABASE_URL")
    
    if not db_url:
        # Fallback to service-specific SQLite for development
        db_url = f"sqlite:///./{service_name}_db.db"
    
    if db_url.startswith("sqlite"):
        engine = create_engine(db_url, connect_args={"check_same_thread": False})
    else:
        engine = create_engine(db_url)
    
    return engine


def get_session_local(engine):
    """Create SessionLocal for given engine"""
    return sessionmaker(autocommit=False, autoflush=False, bind=engine)


def get_db(SessionLocal):
    """Dependency to get database session"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

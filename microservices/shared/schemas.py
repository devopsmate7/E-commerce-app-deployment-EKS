"""
Shared Pydantic schemas across microservices
"""
from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime
from enum import Enum


# Enums
class UserRole(str, Enum):
    USER = "user"
    ADMIN = "admin"


class OrderStatus(str, Enum):
    PENDING = "pending"
    COMPLETED = "completed"
    FAILED = "failed"
    CANCELLED = "cancelled"


# Base Response Models
class UserBase(BaseModel):
    id: int
    email: str
    full_name: str
    role: UserRole

    class Config:
        from_attributes = True


class CourseBase(BaseModel):
    id: int
    title: str
    description: str
    price: float
    instructor: str
    session_duration: Optional[int]
    thumbnail: Optional[str]
    category: Optional[str]
    level: Optional[str]

    class Config:
        from_attributes = True


class OrderBase(BaseModel):
    id: int
    user_id: int
    total_amount: float
    status: OrderStatus
    transaction_id: Optional[str]

    class Config:
        from_attributes = True

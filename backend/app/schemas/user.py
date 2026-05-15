from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime
from app.models.user import UserRole


class UserCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    email: EmailStr
    password: str = Field(..., min_length=6)
    role: UserRole = UserRole.CASHIER
    department_id: Optional[str] = None


class UserUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    password: Optional[str] = None
    role: Optional[UserRole] = None
    department_id: Optional[str] = None
    active: Optional[bool] = None


class DepartmentMin(BaseModel):
    id: str
    name: str
    class Config:
        from_attributes = True


class UserOut(BaseModel):
    id: str
    name: str
    email: str
    role: UserRole
    active: bool
    department_id: Optional[str] = None
    department: Optional[DepartmentMin] = None
    created_at: datetime

    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class LoginRequest(BaseModel):
    email: EmailStr
    password: str

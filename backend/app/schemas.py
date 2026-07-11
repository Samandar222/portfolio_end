from datetime import datetime

from pydantic import BaseModel, EmailStr, Field


class ContactMessageCreate(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    message: str = Field(min_length=5, max_length=5000)


class ContactMessageOut(BaseModel):
    id: int
    name: str
    email: str
    message: str
    is_read: bool
    created_at: datetime

    class Config:
        from_attributes = True


class ProjectOut(BaseModel):
    id: int
    title: str
    description: str
    image: str
    link: str
    github: str | None = None
    order: int = 0

    class Config:
        from_attributes = True


class ProjectCreate(BaseModel):
    title: str
    description: str
    image: str
    link: str
    github: str | None = None
    order: int = 0


class ProjectUpdate(BaseModel):
    """All fields optional — only send what you want to change (PATCH-style body)."""

    title: str | None = None
    description: str | None = None
    image: str | None = None
    link: str | None = None
    github: str | None = None
    order: int | None = None


class AdminLogin(BaseModel):
    api_key: str

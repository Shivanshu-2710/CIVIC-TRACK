
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


IssueCategory = Literal[
    "roads",
    "water",
    "sanitation",
    "streetlights",
    "drainage",
    "other",
]

IssueStatus = Literal[
    "submitted",
    "under_review",
    "in_progress",
    "resolved",
    "rejected",
]


class IssueCreate(BaseModel):
    title: str = Field(min_length=5, max_length=150)
    description: str = Field(min_length=10, max_length=5000)
    category: IssueCategory
    location: str | None = Field(default=None, max_length=255)
    latitude: float | None = Field(default=None, ge=-90, le=90)
    longitude: float | None = Field(default=None, ge=-180, le=180)


class IssueUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=5, max_length=150)
    description: str | None = Field(default=None, min_length=10, max_length=5000)
    category: IssueCategory | None = None
    location: str | None = Field(default=None, max_length=255)


class IssueStatusUpdate(BaseModel):
    status: Literal[
        "under_review",
        "in_progress",
        "resolved",
        "rejected",
    ]
    note: str | None = Field(default=None, max_length=1000)


class IssueAssignment(BaseModel):
    assigned_to: int | None


class IssueResponse(BaseModel):
    id: int
    title: str
    description: str
    category: str
    status: str
    location: str | None
    latitude: float | None
    longitude: float | None
    reporter_id: int
    assigned_to: int | None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class IssueHistoryResponse(BaseModel):
    id: int
    issue_id: int
    changed_by: int
    old_status: str | None
    new_status: str
    note: str | None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class CommentCreate(BaseModel):
    content: str = Field(min_length=1, max_length=3000)


class CommentResponse(BaseModel):
    id: int
    issue_id: int
    user_id: int
    content: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class AssignmentHistoryResponse(BaseModel):
    id: int
    issue_id: int
    changed_by: int
    old_assigned_to: int | None
    new_assigned_to: int | None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class DashboardStats(BaseModel):
    total_issues: int
    unresolved_issues: int
    resolved_issues: int
    issues_by_status: dict[str, int]

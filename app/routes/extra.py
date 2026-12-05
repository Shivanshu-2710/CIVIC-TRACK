
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user, require_admin
from app.db.dependencies import get_db
from app.models import Issue, User
from app.schemas.issue import (
    CommentCreate,
    CommentResponse,
    AssignmentHistoryResponse,
    IssueResponse,
    DashboardStats,
)
from app.services.issue_service import (
    list_my_issues,
    create_comment,
    list_comments,
    list_assignment_history,
    get_dashboard_stats,
)

router = APIRouter(tags=["Additional Features"])


@router.get("/issues/mine", response_model=list[IssueResponse])
def my_issues(
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
):
    return list_my_issues(db, current_user.id)


@router.post(
    "/issues/{issue_id}/comments",
    response_model=CommentResponse,
    status_code=201,
)
def add_comment(
    issue_id: int,
    data: CommentCreate,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
):
    issue = db.get(Issue, issue_id)

    if issue is None:
        raise HTTPException(status_code=404, detail="Issue not found")

    return create_comment(
        db,
        issue_id,
        current_user.id,
        data.content,
    )


@router.get(
    "/issues/{issue_id}/comments",
    response_model=list[CommentResponse],
)
def get_comments(
    issue_id: int,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
):
    if db.get(Issue, issue_id) is None:
        raise HTTPException(status_code=404, detail="Issue not found")

    return list_comments(db, issue_id)


@router.get(
    "/issues/{issue_id}/assignments",
    response_model=list[AssignmentHistoryResponse],
)
def get_assignments(
    issue_id: int,
    db: Annotated[Session, Depends(get_db)],
    admin: Annotated[User, Depends(require_admin)],
):
    if db.get(Issue, issue_id) is None:
        raise HTTPException(status_code=404, detail="Issue not found")

    return list_assignment_history(db, issue_id)


@router.get("/admin/dashboard", response_model=DashboardStats)
def admin_dashboard(
    db: Annotated[Session, Depends(get_db)],
    admin: Annotated[User, Depends(require_admin)],
):
    return get_dashboard_stats(db)

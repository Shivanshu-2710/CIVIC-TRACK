
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user, require_admin
from app.db.dependencies import get_db
from app.models import Issue, User
from app.schemas.issue import (
    IssueCreate,
    IssueUpdate,
    IssueStatusUpdate,
    IssueAssignment,
    IssueResponse,
    IssueHistoryResponse,
)
from app.services.issue_service import (
    create_issue,
    get_issue,
    list_issues,
    list_my_issues,
    update_issue,
    assign_issue,
    change_issue_status,
    get_issue_history,
)

router = APIRouter(prefix="/issues", tags=["Issues"])


@router.post(
    "",
    response_model=IssueResponse,
    status_code=status.HTTP_201_CREATED,
)
def report_issue(
    data: IssueCreate,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
):
    return create_issue(db, data, current_user.id)


@router.get("/mine", response_model=list[IssueResponse])
def my_issues(
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
):
    return list_my_issues(db, current_user.id)


@router.get("", response_model=list[IssueResponse])
def browse_issues(
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
    category: str | None = None,
    issue_status: str | None = Query(default=None, alias="status"),
    search: str | None = None,
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
):
    return list_issues(
        db,
        category=category,
        status=issue_status,
        search=search,
        skip=skip,
        limit=limit,
    )


@router.get("/{issue_id}", response_model=IssueResponse)
def issue_details(
    issue_id: int,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
):
    issue = get_issue(db, issue_id)

    if issue is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Issue not found",
        )

    return issue


@router.patch("/{issue_id}", response_model=IssueResponse)
def edit_issue(
    issue_id: int,
    data: IssueUpdate,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
):
    issue = get_issue(db, issue_id)

    if issue is None:
        raise HTTPException(status_code=404, detail="Issue not found")

    if issue.reporter_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Permission denied")

    if not data.model_dump(exclude_unset=True):
        raise HTTPException(status_code=400, detail="No changes provided")

    return update_issue(db, issue, data)


@router.patch("/{issue_id}/assign", response_model=IssueResponse)
def assign_issue_to_admin(
    issue_id: int,
    data: IssueAssignment,
    db: Annotated[Session, Depends(get_db)],
    admin: Annotated[User, Depends(require_admin)],
):
    issue = get_issue(db, issue_id)

    if issue is None:
        raise HTTPException(status_code=404, detail="Issue not found")

    result = assign_issue(db, issue, admin.id, data.assigned_to)

    if result is None:
        raise HTTPException(
            status_code=400,
            detail="Assigned user must be an administrator",
        )

    return result


@router.patch("/{issue_id}/status", response_model=IssueResponse)
def update_status(
    issue_id: int,
    data: IssueStatusUpdate,
    db: Annotated[Session, Depends(get_db)],
    admin: Annotated[User, Depends(require_admin)],
):
    issue = get_issue(db, issue_id)

    if issue is None:
        raise HTTPException(status_code=404, detail="Issue not found")

    changed = change_issue_status(
        db,
        issue,
        admin.id,
        data.status,
        data.note,
    )

    if not changed:
        raise HTTPException(
            status_code=409,
            detail=f"Cannot change status from {issue.status} to {data.status}",
        )

    return issue


@router.get(
    "/{issue_id}/history",
    response_model=list[IssueHistoryResponse],
)
def issue_history(
    issue_id: int,
    db: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
):
    issue = get_issue(db, issue_id)

    if issue is None:
        raise HTTPException(status_code=404, detail="Issue not found")

    return get_issue_history(db, issue_id)

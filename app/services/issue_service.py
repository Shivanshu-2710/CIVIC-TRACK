
from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from app.models import Issue, IssueHistory, User
from app.schemas.issue import IssueCreate, IssueUpdate


VALID_TRANSITIONS = {
    "submitted": {"under_review", "rejected"},
    "under_review": {"in_progress", "rejected"},
    "in_progress": {"resolved"},
    "resolved": set(),
    "rejected": set(),
}


def create_issue(db: Session, data: IssueCreate, user_id: int):
    issue = Issue(
        **data.model_dump(),
        reporter_id=user_id,
    )

    db.add(issue)
    db.flush()

    history = IssueHistory(
        issue_id=issue.id,
        changed_by=user_id,
        old_status=None,
        new_status="submitted",
        note="Issue reported",
    )

    db.add(history)
    db.commit()
    db.refresh(issue)

    return issue


def get_issue(db: Session, issue_id: int):
    return db.get(Issue, issue_id)


def list_issues(
    db: Session,
    category: str | None = None,
    status: str | None = None,
    search: str | None = None,
    skip: int = 0,
    limit: int = 20,
):
    statement = select(Issue)

    if category:
        statement = statement.where(Issue.category == category)

    if status:
        statement = statement.where(Issue.status == status)

    if search:
        term = f"%{search}%"
        statement = statement.where(
            or_(
                Issue.title.ilike(term),
                Issue.description.ilike(term),
                Issue.location.ilike(term),
            )
        )

    statement = (
        statement
        .order_by(Issue.created_at.desc())
        .offset(skip)
        .limit(limit)
    )

    return list(db.scalars(statement).all())


def update_issue(db: Session, issue: Issue, data: IssueUpdate):
    changes = data.model_dump(exclude_unset=True)

    for field, value in changes.items():
        setattr(issue, field, value)

    db.commit()
    db.refresh(issue)

    return issue



def assign_issue(
    db: Session,
    issue: Issue,
    admin_id: int,
    assigned_to: int | None,
):
    if assigned_to is not None:
        assignee = db.get(User, assigned_to)

        if assignee is None or assignee.role != "admin":
            return None

    history = IssueAssignmentHistory(
        issue_id=issue.id,
        changed_by=admin_id,
        old_assigned_to=issue.assigned_to,
        new_assigned_to=assigned_to,
    )

    issue.assigned_to = assigned_to
    db.add(history)
    db.commit()
    db.refresh(issue)

    return issue



def change_issue_status(
    db: Session,
    issue: Issue,
    admin_id: int,
    new_status: str,
    note: str | None,
):
    allowed = VALID_TRANSITIONS.get(issue.status, set())

    if new_status not in allowed:
        return False

    history = IssueHistory(
        issue_id=issue.id,
        changed_by=admin_id,
        old_status=issue.status,
        new_status=new_status,
        note=note,
    )

    issue.status = new_status

    db.add(history)
    db.commit()
    db.refresh(issue)

    return True


def get_issue_history(db: Session, issue_id: int):
    statement = (
        select(IssueHistory)
        .where(IssueHistory.issue_id == issue_id)
        .order_by(IssueHistory.created_at.asc(), IssueHistory.id.asc())
    )

    return list(db.scalars(statement).all())


from sqlalchemy import func

from app.models import Comment, IssueAssignmentHistory


def list_my_issues(db: Session, user_id: int):
    statement = (
        select(Issue)
        .where(Issue.reporter_id == user_id)
        .order_by(Issue.created_at.desc())
    )
    return list(db.scalars(statement).all())


def create_comment(
    db: Session,
    issue_id: int,
    user_id: int,
    content: str,
):
    comment = Comment(
        issue_id=issue_id,
        user_id=user_id,
        content=content,
    )
    db.add(comment)
    db.commit()
    db.refresh(comment)
    return comment


def list_comments(db: Session, issue_id: int):
    statement = (
        select(Comment)
        .where(Comment.issue_id == issue_id)
        .order_by(Comment.created_at.asc(), Comment.id.asc())
    )
    return list(db.scalars(statement).all())


def list_assignment_history(db: Session, issue_id: int):
    statement = (
        select(IssueAssignmentHistory)
        .where(IssueAssignmentHistory.issue_id == issue_id)
        .order_by(
            IssueAssignmentHistory.created_at.asc(),
            IssueAssignmentHistory.id.asc(),
        )
    )
    return list(db.scalars(statement).all())


def get_dashboard_stats(db: Session):
    total = db.scalar(
        select(func.count()).select_from(Issue)
    ) or 0

    resolved = db.scalar(
        select(func.count())
        .select_from(Issue)
        .where(Issue.status == "resolved")
    ) or 0

    unresolved = total - resolved

    grouped = db.execute(
        select(Issue.status, func.count(Issue.id))
        .group_by(Issue.status)
    ).all()

    return {
        "total_issues": total,
        "unresolved_issues": unresolved,
        "resolved_issues": resolved,
        "issues_by_status": {
            status: count for status, count in grouped
        },
    }

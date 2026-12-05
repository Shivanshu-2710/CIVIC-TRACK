
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.security import (
    create_access_token,
    hash_password,
    verify_password,
)
from app.models import User


def register_user(db: Session, name: str, email: str, password: str):
    existing_user = db.scalar(
        select(User).where(User.email == email)
    )

    if existing_user:
        return None

    user = User(
        name=name,
        email=email,
        password_hash=hash_password(password),
    )

    db.add(user)
    db.commit()
    db.refresh(user)

    return user


def authenticate_user(db: Session, email: str, password: str):
    user = db.scalar(
        select(User).where(User.email == email)
    )

    if not user or not verify_password(password, user.password_hash):
        return None

    return user


def create_user_token(user: User) -> str:
    return create_access_token(user.id)

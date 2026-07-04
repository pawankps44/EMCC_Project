# Auth routes: signup, login, and "who am I".
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app import models, schemas
from app.auth import hash_password, verify_password, create_token, get_current_user


# Every route here starts with /auth.
router = APIRouter(
    prefix="/auth",
    tags=["Auth"],
)


# Registers a new account and logs the user straight in.
@router.post("/signup", response_model=schemas.Token)
def signup(payload: schemas.UserCreate, db: Session = Depends(get_db)):
    # Rejects a username that already exists.
    existing = (
        db.query(models.User)
        .filter(models.User.username == payload.username)
        .first()
    )
    if existing is not None:
        raise HTTPException(status_code=400, detail="Username already taken")

    # Creates the user with a hashed password.
    user = models.User(
        username=payload.username,
        display_name=payload.display_name or payload.username,
        hashed_password=hash_password(payload.password),
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    # Returns a token plus the user.
    return {
        "access_token": create_token(user.username),
        "token_type": "bearer",
        "user": user,
    }


# Verifies credentials and returns a token.
@router.post("/login", response_model=schemas.Token)
def login(payload: schemas.LoginRequest, db: Session = Depends(get_db)):
    # Looks up the user.
    user = (
        db.query(models.User)
        .filter(models.User.username == payload.username)
        .first()
    )

    # Rejects a wrong username or password with the same message (don't reveal which).
    if user is None or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid username or password")

    return {
        "access_token": create_token(user.username),
        "token_type": "bearer",
        "user": user,
    }


# Returns the currently logged-in user (used by the frontend to confirm the token).
@router.get("/me", response_model=schemas.UserResponse)
def me(current: models.User = Depends(get_current_user)):
    return current

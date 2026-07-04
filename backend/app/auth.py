# Authentication helpers: password hashing, JWT tokens, and the current-user dependency.
from datetime import datetime, timedelta

# bcrypt hashes and verifies passwords; jwt creates and reads signed tokens.
import bcrypt
import jwt

from fastapi import Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session

from app.database import get_db
from app import models


# Secret used to sign tokens. For a real deployment, move this to an environment variable.
SECRET_KEY = "change-me-emcc-allergen-manager-dev-secret"
ALGORITHM = "HS256"
TOKEN_EXPIRE_HOURS = 12

# Reads the "Authorization: Bearer <token>" header. auto_error=False so we can raise our own 401.
bearer = HTTPBearer(auto_error=False)


# Hashes a plain password into a storable string.
def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


# Checks a plain password against a stored hash.
def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode("utf-8"), hashed.encode("utf-8"))


# Creates a signed token that identifies a user and expires after a set time.
def create_token(username: str) -> str:
    payload = {
        "sub": username,
        "exp": datetime.utcnow() + timedelta(hours=TOKEN_EXPIRE_HOURS),
    }
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


# Dependency that turns the request's token into the logged-in User, or raises 401.
def get_current_user(
    creds: HTTPAuthorizationCredentials = Depends(bearer),
    db: Session = Depends(get_db),
) -> models.User:
    # No token supplied.
    if creds is None:
        raise HTTPException(status_code=401, detail="Not authenticated")

    # Decodes and validates the token.
    try:
        payload = jwt.decode(creds.credentials, SECRET_KEY, algorithms=[ALGORITHM])
        username = payload.get("sub")
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

    # Finds the user named in the token.
    user = db.query(models.User).filter(models.User.username == username).first()
    if user is None:
        raise HTTPException(status_code=401, detail="User no longer exists")

    return user

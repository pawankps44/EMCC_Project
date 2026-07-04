# Imports Session so we can type-hint the database session.
from sqlalchemy.orm import Session

# Imports database models.
from app import models


# Writes one change-log entry for an event.
def log_change(db: Session, event_id: int, message: str, username: str | None = None):
    # Creates the log entry object.
    entry = models.ChangeLog(
        event_id=event_id,
        message=message,
        username=username,
    )

    # Adds it to the session and saves it.
    db.add(entry)
    db.commit()
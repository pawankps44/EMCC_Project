# Logs router: a global audit trail across all events.
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app import models, schemas


# Every route here starts with /logs.
router = APIRouter(
    prefix="/logs",
    tags=["Logs"],
)


# Returns every change-log entry, newest first, with the event name attached.
# Entries for events that were deleted are kept (event_name comes back empty).
@router.get("/", response_model=list[schemas.LogEntry])
def get_all_logs(db: Session = Depends(get_db)):
    # All log entries, newest first.
    logs = (
        db.query(models.ChangeLog)
        .order_by(models.ChangeLog.created_at.desc())
        .all()
    )

    # A lookup of event id -> event name for events that still exist.
    event_names = {e.id: e.name for e in db.query(models.Event).all()}

    # Builds each row, leaving event_name empty for deleted events.
    return [
        {
            "id": entry.id,
            "event_id": entry.event_id,
            "event_name": event_names.get(entry.event_id),
            "message": entry.message,
            "username": entry.username,
            "created_at": entry.created_at,
        }
        for entry in logs
    ]

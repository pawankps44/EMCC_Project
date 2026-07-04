# Imports datetime and timedelta so we can calculate the 48-hour cutoff time.
from datetime import datetime, timedelta

# Imports Session so we can type-hint the database session.
from sqlalchemy.orm import Session

# Imports database models.
from app import models


# Deletes any event whose event start date/time is older than 48 hours.
def cleanup_expired_events(db: Session) -> int:
    # Gets the current UTC time.
    now = datetime.utcnow()

    # Calculates the cutoff time; events before this are older than 48 hours.
    cutoff = now - timedelta(hours=48)

    # Gets all events because event date and event time are stored separately.
    events = db.query(models.Event).all()

    # Stores events that are older than the 48-hour cutoff.
    expired_events = []

    # Checks each event by combining event_date and event_time.
    for event in events:
        event_start = datetime.combine(event.event_date, event.event_time)

        if event_start <= cutoff:
            expired_events.append(event)

    # Stores how many expired events were found.
    deleted_count = len(expired_events)

    # Deletes dishes and allergen records for each expired event.
    for event in expired_events:
        dishes = (
            db.query(models.Dish)
            .filter(models.Dish.event_id == event.id)
            .all()
        )

        for dish in dishes:
            db.query(models.DishAllergen).filter(
                models.DishAllergen.dish_id == dish.id
            ).delete()

            db.delete(dish)

        db.delete(event)

    # Saves all delete operations permanently.
    db.commit()

    # Returns how many events were deleted.
    return deleted_count
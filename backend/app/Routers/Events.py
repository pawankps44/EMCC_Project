# Imports APIRouter to create a separate group of event-related routes.
from fastapi import APIRouter, Depends, HTTPException, Query

# Imports Session so we can type-hint the database session used inside routes.
from sqlalchemy.orm import Session

from app.services.changelog import log_change

# Imports the current-user dependency so routes know who is acting.
from app.auth import get_current_user

# Imports get_db so each route can get a database session.
from app.database import get_db

# Imports database models and API schemas.
from app import models, schemas

from datetime import datetime, timedelta, date

from app.services.cleanup import cleanup_expired_events

from app.menu_templates import MENUS


# Updates event status to ready_to_print if all dishes are complete.
def update_ready_to_print_status(event_id: int, db: Session):
    # Finds the event.
    event = (
        db.query(models.Event)
        .filter(models.Event.id == event_id)
        .first()
    )

    # Stops if event does not exist.
    if event is None:
        return

    # Counts all dishes for this event.
    total_dishes = (
        db.query(models.Dish)
        .filter(models.Dish.event_id == event_id)
        .count()
    )

    # Counts completed dishes for this event.
    completed_dishes = (
        db.query(models.Dish)
        .filter(
            models.Dish.event_id == event_id,
            models.Dish.is_complete == True,
        )
        .count()
    )

    # If all dishes are complete, mark event ready to print.
    if total_dishes > 0 and completed_dishes == total_dishes:
        event.status = "ready_to_print"

    # If not all dishes are complete and event was ready, move it back to in_progress.
    elif event.status == "ready_to_print":
        event.status = "in_progress"

    # Saves any status change.
    db.commit()

# Creates a router for event endpoints; every route in this file starts with /events.
router = APIRouter(
    prefix="/events",
    tags=["Events"],
)


# Creates a new event and saves it into the database.
@router.post("/", response_model=schemas.EventResponse)
def create_event(
    event: schemas.EventCreate,
    db: Session = Depends(get_db),
    current: models.User = Depends(get_current_user),
):
    # Creates a new Event database object using validated request data.
    new_event = models.Event(
        name=event.name,
        event_date=event.event_date,
        event_time=event.event_time,
        room=event.room,
        guest_count=event.guest_count,
        menu_type=event.menu_type,
        created_by=current.display_name,
    )

    # Adds the new event to the current database session.
    db.add(new_event)

    # Saves the new event permanently into the database.
    db.commit()

    # Reloads the event so generated fields like id and created_at are available.
    db.refresh(new_event)

    log_change(db, new_event.id, "Event created", username=current.display_name)

    # Returns the saved event as the API response.
    return new_event


@router.get("/", response_model=list[schemas.EventResponse])
def get_events(
    target_date: date | None = Query(default=None, alias="date"),
    db: Session = Depends(get_db),
):
    # Starts a query over all events.
    query = db.query(models.Event)

    # Narrows to one date if provided.
    if target_date is not None:
        query = query.filter(models.Event.event_date == target_date)

    # Returns them ordered by date then time.
    return query.order_by(models.Event.event_date, models.Event.event_time).all()

# Returns the dashboard: today's events with rolled-up counters.
@router.get("/dashboard", response_model=schemas.DashboardResponse)
def get_dashboard(
    # Optional ?date=YYYY-MM-DD; defaults to today if not given.
    # alias="date" makes FastAPI read the "date" query parameter into target_date.
    target_date: date | None = Query(default=None, alias="date"),

    # When true, ignores the date and returns every event across all dates.
    show_all: bool = Query(default=False),

    # db is the database session.
    db: Session = Depends(get_db),
):
    # Falls back to today's date (only used when not showing all).
    if target_date is None:
        target_date = date.today()

    # Either every event, or just the ones on the chosen date.
    if show_all:
        events = (
            db.query(models.Event)
            .order_by(models.Event.event_date.desc(), models.Event.event_time)
            .all()
        )
    else:
        events = (
            db.query(models.Event)
            .filter(models.Event.event_date == target_date)
            .order_by(models.Event.event_time)
            .all()
        )

    # Running totals for the top counters.
    total_dishes = 0
    total_allergens = 0
    printed_count = 0
    rows = []

    # Builds one row per event and adds to the totals.
    for event in events:
        # All dishes for this event.
        dishes = (
            db.query(models.Dish)
            .filter(models.Dish.event_id == event.id)
            .all()
        )

        dish_count = len(dishes)
        completed = sum(1 for d in dishes if d.is_complete)

        # Counts flagged allergens (present or may contain) across this event's dishes.
        event_allergens = 0
        for d in dishes:
            event_allergens += (
                db.query(models.DishAllergen)
                .filter(
                    models.DishAllergen.dish_id == d.id,
                    models.DishAllergen.state != "absent",
                )
                .count()
            )

        # Adds to the dashboard totals.
        total_dishes += dish_count
        total_allergens += event_allergens

        # Counts this event as printed if it has ever been printed.
        if event.last_printed_version is not None:
            printed_count += 1

        # Completion percentage, guarding against divide-by-zero.
        completion = 0
        if dish_count > 0:
            completion = int((completed / dish_count) * 100)

        # Same reprint + badge logic as the summary endpoint.
        reprint_required = (
            event.last_printed_version is not None
            and event.version > event.last_printed_version
        )

        if dish_count == 0 or completed < dish_count:
            display_status = "incomplete"
        elif reprint_required:
            display_status = "reprint"
        elif event.last_printed_version is not None:
            display_status = "printed"
        else:
            display_status = "ready"

        rows.append({
            "event_id": event.id,
            "event_name": event.name,
            "event_date": event.event_date,
            "event_time": event.event_time,
            "room": event.room,
            "menu_type": event.menu_type,
            "guest_count": event.guest_count,
            "total_dishes": dish_count,
            "completed_dishes": completed,
            "completion_percentage": completion,
            "display_status": display_status,
            "reprint_required": reprint_required,
        })

    # Returns counters + rows.
    return {
        "date": target_date,
        "total_events": len(events),
        "total_dishes": total_dishes,
        "total_allergens": total_allergens,
        "printed_count": printed_count,
        "events": rows,
    }

# Assigns a standard menu to an event: replaces its dishes and resets allergen entry.
@router.post("/{event_id}/assign-menu", response_model=list[schemas.DishResponse])
def assign_menu(
    # event_id comes from the URL path.
    event_id: int,

    # payload contains the chosen menu name.
    payload: schemas.MenuAssign,

    # db is the database session.
    db: Session = Depends(get_db),

    # current is the logged-in user.
    current: models.User = Depends(get_current_user),
):
    # Finds the event.
    event = (
        db.query(models.Event)
        .filter(models.Event.id == event_id)
        .first()
    )

    # Returns 404 if the event does not exist.
    if event is None:
        raise HTTPException(status_code=404, detail="Event not found")

    # Looks up the chosen menu template.
    template = MENUS.get(payload.menu_name)

    # Returns 400 if the menu name is invalid.
    if template is None:
        raise HTTPException(status_code=400, detail="Invalid menu name")

    # Removes the event's existing dishes and their allergen records.
    existing_dishes = (
        db.query(models.Dish)
        .filter(models.Dish.event_id == event_id)
        .all()
    )

    for dish in existing_dishes:
        db.query(models.DishAllergen).filter(
            models.DishAllergen.dish_id == dish.id
        ).delete()
        db.delete(dish)

    # Creates fresh dishes from the template, with empty allergens and not complete.
    new_dishes = []

    for item in template:
        new_dish = models.Dish(
            event_id=event_id,
            name=item["name"],
            section=item["section"],
            dietary_tags=item["dietary_tags"],
            is_complete=False,
        )
        db.add(new_dish)
        new_dishes.append(new_dish)

    # Records the assigned menu on the event and resets its workflow.
    event.menu_type = payload.menu_name
    event.status = "in_progress"

    # Bumps the version because the dish list changed (forces a reprint if printed before).
    event.version += 1

    # Saves everything.
    db.commit()

    # Reloads the new dishes so their generated IDs are available.
    for dish in new_dishes:
        db.refresh(dish)

    # Logs the change.
    log_change(db, event_id, f"Menu changed — {payload.menu_name} assigned, allergen entry reset", username=current.display_name)

    # Returns the new dish list.
    return new_dishes


# Returns one event using its database ID.
@router.get("/{event_id}", response_model=schemas.EventResponse)
def get_event(event_id: int, db: Session = Depends(get_db)):
    # Searches the events table for an event with the matching ID.
    event = (
        db.query(models.Event)
        .filter(models.Event.id == event_id)
        .first()
    )

    # Returns 404 if the event does not exist.
    if event is None:
        raise HTTPException(
            status_code=404,
            detail="Event not found",
        )

    # Returns the matching event.
    return event


# Updates one event using its database ID.
@router.put("/{event_id}", response_model=schemas.EventResponse)
def update_event(
    event_id: int,
    updated_event: schemas.EventUpdate,
    db: Session = Depends(get_db),
    current: models.User = Depends(get_current_user),
):
    # Searches the events table for the event we want to update.
    event = (
        db.query(models.Event)
        .filter(models.Event.id == event_id)
        .first()
    )

    # Returns 404 if the event does not exist.
    if event is None:
        raise HTTPException(
            status_code=404,
            detail="Event not found",
        )

    # Updates the event fields using validated request data.
    event.name = updated_event.name
    event.event_date = updated_event.event_date
    event.event_time = updated_event.event_time
    event.room = updated_event.room
    event.guest_count = updated_event.guest_count
    event.menu_type = updated_event.menu_type

    # Increases the version number because the event data changed.
    event.version += 1

    # Saves the updated event permanently into the database.
    db.commit()

    # Reloads the updated event from the database.
    db.refresh(event)

    log_change(db, event.id, "Event details updated", username=current.display_name)

    # Returns the updated event as the API response.
    return event


# Updates only the status of one event.
@router.put("/{event_id}/status", response_model=schemas.EventResponse)
def update_event_status(
    # event_id comes from the URL path.
    event_id: int,

    # status_update contains the new status sent by the frontend.
    status_update: schemas.EventStatusUpdate,

    # db is the database session.
    db: Session = Depends(get_db),

    # current is the logged-in user.
    current: models.User = Depends(get_current_user),
):
    # Searches the events table for the matching event.
    event = (
        db.query(models.Event)
        .filter(models.Event.id == event_id)
        .first()
    )

    # Returns 404 if the event does not exist.
    if event is None:
        raise HTTPException(
            status_code=404,
            detail="Event not found",
        )

    # Defines the allowed workflow statuses for an event.
    allowed_statuses = [
        "draft",
        "in_progress",
        "ready_to_print",
        "printed",
        "completed",
    ]

    # Rejects invalid status values.
    if status_update.status not in allowed_statuses:
        raise HTTPException(
            status_code=400,
            detail="Invalid event status",
        )

    # Updates the event status.
    event.status = status_update.status

    # If event is completed, store completion time and set cleanup time 48 hours later.
    if status_update.status == "completed":
        event.completed_at = datetime.utcnow()
        event.cleanup_after = event.completed_at + timedelta(hours=48)

    # If event is moved back from completed, clear cleanup fields.
    if status_update.status != "completed":
        event.completed_at = None
        event.cleanup_after = None
        
    # Increases version because event workflow status changed.
    event.version += 1

    # Saves the updated status permanently.
    db.commit()

    # Reloads the event from the database.
    db.refresh(event)

    log_change(db, event.id, f"Status changed to {event.status}", username=current.display_name)

    # Returns the updated event.
    return event

# Records that an event's documents were printed at the current version.
@router.put("/{event_id}/print", response_model=schemas.EventResponse)
def print_event(
    # event_id comes from the URL path.
    event_id: int,

    # db is the database session.
    db: Session = Depends(get_db),

    # current is the logged-in user.
    current: models.User = Depends(get_current_user),
):
    # Finds the event.
    event = (
        db.query(models.Event)
        .filter(models.Event.id == event_id)
        .first()
    )

    # Returns 404 if the event does not exist.
    if event is None:
        raise HTTPException(
            status_code=404,
            detail="Event not found",
        )

    # Remembers the version and time of this print.
    event.last_printed_version = event.version
    event.last_printed_at = datetime.utcnow()

    # Marks the event as printed.
    event.status = "printed"

    # Saves and reloads.
    db.commit()
    db.refresh(event)

    # Records the print in the change log.
    log_change(db, event.id, f"Printed all 3 documents · v{event.version}", username=current.display_name)

    # Returns the updated event.
    return event

# Returns a summary of one event for dashboard/progress display.
@router.get("/{event_id}/summary", response_model=schemas.EventSummaryResponse)
def get_event_summary(
    # event_id comes from the URL path.
    event_id: int,

    # db is the database session.
    db: Session = Depends(get_db),
):
    # Searches the events table for the matching event.
    event = (
        db.query(models.Event)
        .filter(models.Event.id == event_id)
        .first()
    )

    # Returns 404 if the event does not exist.
    if event is None:
        raise HTTPException(
            status_code=404,
            detail="Event not found",
        )

    # Counts all dishes linked to this event.
    total_dishes = (
        db.query(models.Dish)
        .filter(models.Dish.event_id == event_id)
        .count()
    )

    # Counts only completed dishes linked to this event.
    completed_dishes = (
        db.query(models.Dish)
        .filter(
            models.Dish.event_id == event_id,
            models.Dish.is_complete == True,
        )
        .count()
    )

    # Calculates completion percentage safely.
    completion_percentage = 0

    if total_dishes > 0:
        completion_percentage = int((completed_dishes / total_dishes) * 100)

    # Event is ready to print only if it has dishes and all are complete.
    ready_to_print = total_dishes > 0 and completed_dishes == total_dishes

    # Reprint is needed only if it was printed before AND has changed since.
    reprint_required = (
        event.last_printed_version is not None
        and event.version > event.last_printed_version
    )

    # Works out the single badge the dashboard shows.
    if total_dishes == 0 or completed_dishes < total_dishes:
        display_status = "incomplete"
    elif reprint_required:
        display_status = "reprint"
    elif event.last_printed_version is not None:
        display_status = "printed"
    else:
        display_status = "ready"

    # Returns dashboard-style event summary.
    return {
        "event_id": event.id,
        "event_name": event.name,
        "status": event.status,
        "version": event.version,
        "total_dishes": total_dishes,
        "completed_dishes": completed_dishes,
        "completion_percentage": completion_percentage,
        "ready_to_print": ready_to_print,
        "last_printed_version": event.last_printed_version,
        "reprint_required": reprint_required,
        "display_status": display_status,
    }

# Returns the change-log history for one event, newest first.
@router.get("/{event_id}/changelog", response_model=list[schemas.ChangeLogResponse])
def get_event_changelog(
    # event_id comes from the URL path.
    event_id: int,

    # db is the database session.
    db: Session = Depends(get_db),
):
    # Confirms the event exists.
    event = (
        db.query(models.Event)
        .filter(models.Event.id == event_id)
        .first()
    )

    # Returns 404 if the event does not exist.
    if event is None:
        raise HTTPException(
            status_code=404,
            detail="Event not found",
        )

    # Gets all log entries for this event, newest first.
    logs = (
        db.query(models.ChangeLog)
        .filter(models.ChangeLog.event_id == event_id)
        .order_by(models.ChangeLog.created_at.desc())
        .all()
    )

    # Returns the history.
    return logs

# Deletes one event using its database ID.
@router.delete("/{event_id}")
def delete_event(event_id: int, db: Session = Depends(get_db), current: models.User = Depends(get_current_user)):
    # Searches the events table for the event we want to delete.
    event = (
        db.query(models.Event)
        .filter(models.Event.id == event_id)
        .first()
    )

    # Returns 404 if the event does not exist.
    if event is None:
        raise HTTPException(
            status_code=404,
            detail="Event not found",
        )

    # Marks the event for deletion from the database.
    db.delete(event)

    # Saves the delete operation permanently.
    db.commit()

    # Returns a simple confirmation response.
    return {
        "message": "Event deleted successfully"
    }

# Manually triggers cleanup for events older than 48 hours.
@router.delete("/cleanup/expired")
def cleanup_expired_events_endpoint(
    # db is the database session.
    db: Session = Depends(get_db),
):
    # Runs cleanup logic and gets how many events were deleted.
    deleted_count = cleanup_expired_events(db)

    # Returns cleanup result.
    return {
        "message": "Expired events older than 48 hours deleted",
        "deleted_count": deleted_count,
    }
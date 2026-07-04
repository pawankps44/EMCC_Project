# Imports APIRouter to create a separate group of dish-related routes.
from fastapi import APIRouter, Depends, HTTPException

# Imports Session so we can type-hint database sessions.
from sqlalchemy.orm import Session

# Imports database session dependency.
from app.database import get_db

# Imports database models and API schemas.
from app import models, schemas

from app.services.changelog import log_change

# Imports the current-user dependency so routes know who is acting.
from app.auth import get_current_user


# Creates a router for dish endpoints.
router = APIRouter(
    prefix="/dishes",
    tags=["Dishes"],
)

# Creates a new dish linked to a specific event.
@router.post("/events/{event_id}", response_model=schemas.DishResponse)
def create_dish(
    # event_id comes from the URL path.
    event_id: int,

    # dish contains validated request body data.
    dish: schemas.DishCreate,

    # db is the database session.
    db: Session = Depends(get_db),

    # current is the logged-in user.
    current: models.User = Depends(get_current_user),
):
    # Checks if the parent event exists before creating the dish.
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

    # Creates a new Dish database object.
    new_dish = models.Dish(
        event_id=event_id,
        name=dish.name,
        section=dish.section,
        dietary_tags=dish.dietary_tags,
        may_contain_notes=dish.may_contain_notes,
    )

    # Adds the new dish to the database session.
    db.add(new_dish)

    # Saves the dish permanently.
    db.commit()

    # Reloads the saved dish.
    db.refresh(new_dish)

    # Records who added the dish.
    log_change(db, event_id, f"Dish added — {new_dish.name}", username=current.display_name)

    # Returns the saved dish.
    return new_dish

# Returns one dish using its database ID.
@router.get("/{dish_id}", response_model=schemas.DishResponse)
def get_dish(
    # dish_id comes from the URL path.
    dish_id: int,

    # db is the database session.
    db: Session = Depends(get_db),
):
    # Searches the dishes table for the matching dish ID.
    dish = (
        db.query(models.Dish)
        .filter(models.Dish.id == dish_id)
        .first()
    )

    # Returns 404 if the dish does not exist.
    if dish is None:
        raise HTTPException(
            status_code=404,
            detail="Dish not found",
        )

    # Returns the matching dish.
    return dish

# Updates one dish using its database ID.
@router.put("/{dish_id}", response_model=schemas.DishResponse)
def update_dish(
    # dish_id comes from the URL path.
    dish_id: int,

    # updated_dish contains validated request body data.
    updated_dish: schemas.DishUpdate,

    # db is the database session.
    db: Session = Depends(get_db),
):
    # Searches the dishes table for the matching dish ID.
    dish = (
        db.query(models.Dish)
        .filter(models.Dish.id == dish_id)
        .first()
    )

    # Returns 404 if the dish does not exist.
    if dish is None:
        raise HTTPException(
            status_code=404,
            detail="Dish not found",
        )

    # Updates dish fields using request body data.
    dish.name = updated_dish.name
    dish.section = updated_dish.section
    dish.dietary_tags = updated_dish.dietary_tags
    dish.may_contain_notes = updated_dish.may_contain_notes
    dish.is_complete = updated_dish.is_complete

    # Saves the updated dish permanently.
    db.commit()

    # Reloads updated dish from the database.
    db.refresh(dish)

    # Updates parent event status if dish completion changed.
    event_id = dish.event_id

    # Counts all dishes linked to this event.
    total_dishes = (
        db.query(models.Dish)
        .filter(models.Dish.event_id == event_id)
        .count()
    )

    # Counts completed dishes linked to this event.
    completed_dishes = (
        db.query(models.Dish)
        .filter(
        models.Dish.event_id == event_id,
        models.Dish.is_complete == True,
        )
        .count()
    )

    # Finds the parent event.
    event = (
        db.query(models.Event)
        .filter(models.Event.id == event_id)
        .first()
    )

    # Updates event status based on dish completion.
    if event is not None:
        if total_dishes > 0 and completed_dishes == total_dishes:
            event.status = "ready_to_print"
        else:
            event.status = "in_progress"

        db.commit()

    # Returns updated dish.
    return dish

# Deletes one dish using its database ID.
@router.delete("/{dish_id}")
def delete_dish(
    # dish_id comes from the URL path.
    dish_id: int,

    # db is the database session.
    db: Session = Depends(get_db),

    # current is the logged-in user.
    current: models.User = Depends(get_current_user),
):
    # Searches the dishes table for the matching dish ID.
    dish = (
        db.query(models.Dish)
        .filter(models.Dish.id == dish_id)
        .first()
    )

    # Returns 404 if the dish does not exist.
    if dish is None:
        raise HTTPException(
            status_code=404,
            detail="Dish not found",
        )

    # Remembers details for the log before deleting.
    event_id = dish.event_id
    dish_name = dish.name

    # Marks the dish for deletion from the database.
    db.delete(dish)

    # Saves the delete operation permanently.
    db.commit()

    # Records who removed the dish.
    log_change(db, event_id, f"Dish removed — {dish_name}", username=current.display_name)

    # Returns confirmation response.
    return {
        "message": "Dish deleted successfully"
    }

# Updates all allergen states for one dish.
@router.put("/{dish_id}/allergens", response_model=list[schemas.DishAllergenResponse])
def update_dish_allergens(
    # dish_id comes from the URL path.
    dish_id: int,

    # payload contains the list of allergen states sent by the frontend.
    payload: schemas.DishAllergenBulkUpdate,

    # db is the database session.
    db: Session = Depends(get_db),

    # current is the logged-in user.
    current: models.User = Depends(get_current_user),
):
    # Checks if the dish exists.
    dish = (
        db.query(models.Dish)
        .filter(models.Dish.id == dish_id)
        .first()
    )

    # Returns 404 if the dish does not exist.
    if dish is None:
        raise HTTPException(
            status_code=404,
            detail="Dish not found",
        )
    
    # Reads the current allergen states first, so we can compare and log what changed.
    existing = (
        db.query(models.DishAllergen)
        .filter(models.DishAllergen.dish_id == dish_id)
        .all()
    )
    old_states = {a.allergen_name: a.state for a in existing}

    # Deletes old allergen states for this dish before saving the new ones.
    db.query(models.DishAllergen).filter(
        models.DishAllergen.dish_id == dish_id
    ).delete()

    # Creates a list to store the new allergen database objects.
    saved_allergens = []

    # Loops through each allergen sent by the frontend.
    for allergen in payload.allergens:
        # Creates a new DishAllergen database object.
        new_allergen = models.DishAllergen(
            dish_id=dish_id,
            allergen_name=allergen.allergen_name,
            state=allergen.state,
        )

        # Adds the new allergen record to the database session.
        db.add(new_allergen)

        # Keeps it in the response list.
        saved_allergens.append(new_allergen)

    # Saves all changes permanently.
    db.commit()

    # Reloads each saved allergen so generated IDs are available.
    for allergen in saved_allergens:
        db.refresh(allergen)

    # Human-readable labels for each state.
    labels = {
        "absent": "absent",
        "present": "present",
        "may_contain": "may contain",
    }

    # Builds a lookup of the new states.
    new_states = {a.allergen_name: a.state for a in payload.allergens}

    # Looks at every allergen that appears in either the old or new set.
    all_names = set(old_states) | set(new_states)

    # Tracks whether anything actually changed.
    changed = False

    # Logs each allergen whose state is different from before.
    for name in sorted(all_names):
        old = old_states.get(name, "absent")
        new = new_states.get(name, "absent")

        if old != new:
            changed = True
            log_change(
                db,
                dish.event_id,
                f"{dish.name} — {name} moved to '{labels.get(new, new)}'",
                username=current.display_name,
            )

    # If anything changed, bump the parent event's version so a later edit
    # after printing will correctly flag a reprint.
    if changed:
        event = (
            db.query(models.Event)
            .filter(models.Event.id == dish.event_id)
            .first()
        )

        if event is not None:
            event.version += 1
            db.commit()

    # Returns saved allergen states.
    return saved_allergens

# Returns all allergen states saved for one dish.
@router.get("/{dish_id}/allergens", response_model=list[schemas.DishAllergenResponse])
def get_dish_allergens(
    # dish_id comes from the URL path.
    dish_id: int,

    # db is the database session.
    db: Session = Depends(get_db),
):
    # Checks if the dish exists.
    dish = (
        db.query(models.Dish)
        .filter(models.Dish.id == dish_id)
        .first()
    )

    # Returns 404 if the dish does not exist.
    if dish is None:
        raise HTTPException(
            status_code=404,
            detail="Dish not found",
        )

    # Queries all allergen states linked to this dish.
    allergens = (
        db.query(models.DishAllergen)
        .filter(models.DishAllergen.dish_id == dish_id)
        .all()
    )

    # Returns the allergen state list.
    return allergens

# Returns every dish for one event, each with its allergen states attached.
@router.get("/events/{event_id}", response_model=list[schemas.DishWithAllergens])
def get_dishes_for_event(
    # event_id comes from the URL path.
    event_id: int,

    # db is the database session.
    db: Session = Depends(get_db),
):
    # Confirms the parent event exists first.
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

    # Gets all dishes for this event, in creation order.
    dishes = (
        db.query(models.Dish)
        .filter(models.Dish.event_id == event_id)
        .order_by(models.Dish.id)
        .all()
    )

    # Builds the response: for each dish, attach its allergen records.
    result = []

    for dish in dishes:
        # Fetches the allergen states saved for this dish.
        allergens = (
            db.query(models.DishAllergen)
            .filter(models.DishAllergen.dish_id == dish.id)
            .all()
        )

        # Combines dish fields plus its allergens into one object.
        result.append({
            "id": dish.id,
            "event_id": dish.event_id,
            "name": dish.name,
            "section": dish.section,
            "dietary_tags": dish.dietary_tags,
            "may_contain_notes": dish.may_contain_notes,
            "is_complete": dish.is_complete,
            "allergens": allergens,
        })

    # Returns the list of dishes-with-allergens.
    return result
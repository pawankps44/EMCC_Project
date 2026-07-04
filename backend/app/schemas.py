# Imports date/time types so event_date and event_time are handled correctly in API requests/responses.
from datetime import date, time, datetime

# Imports Pydantic BaseModel, which FastAPI uses to validate request and response data.
from pydantic import BaseModel


# Schema used when the frontend sends data to create a new event.
class EventCreate(BaseModel):
    # Name of the event, for example "Nottingham Tech Summit".
    name: str

    # Date of the event, expected in YYYY-MM-DD format.
    event_date: date

    # Time of the event, expected in HH:MM:SS format.
    event_time: time

    # Room or venue name, for example "Room 4".
    room: str

    # Number of guests attending the event.
    guest_count: int

    # Menu assigned to the event, for now simple text like "Menu A".
    menu_type: str

# Schema used when the frontend sends data to update an existing event.
class EventUpdate(BaseModel):
    # Updated event name.
    name: str

    # Updated event date.
    event_date: date

    # Updated event time.
    event_time: time

    # Updated room or venue.
    room: str

    # Updated guest count.
    guest_count: int

    # Updated menu type.
    menu_type: str


# Schema used when the API sends event data back to the frontend.
class EventResponse(BaseModel):
    # Unique database ID of the event.
    id: int

    # Name of the event.
    name: str

    # Date of the event.
    event_date: date

    # Time of the event.
    event_time: time

    # Room or venue name.
    room: str

    # Number of guests.
    guest_count: int

    # Menu assigned to the event.
    menu_type: str

    # Current workflow status, such as draft, ready, printed, or completed.
    status: str

    # Version number of this event.
    version: int

    # Timestamp for when the event was created.
    created_at: datetime

    # Timestamp for when the event was completed; can be empty.
    completed_at: datetime | None

    # Timestamp for when this event becomes eligible for cleanup; can be empty.
    cleanup_after: datetime | None

    # Allows Pydantic to read data from SQLAlchemy model objects.
    model_config = {
        "from_attributes": True
    }

    # Version that was last printed; empty until first print.
    last_printed_version: int | None

    # When the event was last printed.
    last_printed_at: datetime | None

    # Name of the user who created the event.
    created_by: str | None = None

# Schema used when the frontend wants to update only the event status.
class EventStatusUpdate(BaseModel):
    # New event status, for example "draft", "ready_to_print", "printed", or "completed".
    status: str


# Schema used when the API returns a dashboard-style summary for one event.
class EventSummaryResponse(BaseModel):
    # Unique database ID of the event.
    event_id: int

    # Event name.
    event_name: str

    # Current event status.
    status: str

    # Current event version.
    version: int

    # Total number of dishes linked to the event.
    total_dishes: int

    # Number of dishes marked complete.
    completed_dishes: int

    # Completion percentage from 0 to 100.
    completion_percentage: int

    # True if all dishes are complete and the event has at least one dish.
    ready_to_print: bool

    # Version last printed; empty until first print.
    last_printed_version: int | None

    # True when data has changed since the last print.
    reprint_required: bool
 
    # Single badge for the dashboard: "incomplete", "ready", "printed", or "reprint".
    display_status: str

# Schema used when the frontend sends data to create a new dish.
class DishCreate(BaseModel):
    # Dish name, for example "Tomato & basil soup".
    name: str

    # Dish section, for example "Starter", "Main", "Side", or "Dessert".
    section: str

    # Dietary tags as text for now, for example "V,VG" or "NCGI".
    dietary_tags: str | None = None

    # Optional manual "may contain" note.
    may_contain_notes: str | None = None


# Schema used when the frontend sends data to update an existing dish.
class DishUpdate(BaseModel):
    # Updated dish name.
    name: str

    # Updated dish section.
    section: str

    # Updated dietary tags.
    dietary_tags: str | None = None

    # Whether allergen entry for this dish is complete.
    is_complete: bool

    # Optional manual "may contain" note.
    may_contain_notes: str | None = None

# Schema used when the API sends dish data back to the frontend.
class DishResponse(BaseModel):
    # Unique database ID of the dish.
    id: int

    # ID of the event this dish belongs to.
    event_id: int

    # Dish name.
    name: str

    # Dish section.
    section: str

    # Dietary tags.
    dietary_tags: str | None

    # Completion status.
    is_complete: bool

    # Optional manual "may contain" note.
    may_contain_notes: str | None = None

    # Allows Pydantic to read data from SQLAlchemy model objects.
    model_config = {
        "from_attributes": True
    }

# Schema used when the frontend sends one allergen state for a dish.
class DishAllergenCreate(BaseModel):
    # Allergen name, for example "Gluten", "Milk", or "Nuts".
    allergen_name: str

    # Allergen state, expected as "absent", "present", or "may_contain".
    state: str


# Schema used when the API returns one allergen state.
class DishAllergenResponse(BaseModel):
    # Unique database ID of this allergen record.
    id: int

    # ID of the dish this allergen record belongs to.
    dish_id: int

    # Allergen name.
    allergen_name: str

    # Allergen state.
    state: str

    # Allows Pydantic to read data from SQLAlchemy model objects.
    model_config = {
        "from_attributes": True
    }

# Schema used when returning a dish together with all its allergen states,
# so the frontend can render one dish card in a single object.
class DishWithAllergens(BaseModel):
    # Unique database ID of the dish.
    id: int

    # ID of the event this dish belongs to.
    event_id: int

    # Dish name.
    name: str

    # Dish section (Starter, Main, Side, Dessert).
    section: str

    # Dietary tags as text, e.g. "V,VG".
    dietary_tags: str | None

    # Whether allergen entry for this dish is complete.
    is_complete: bool

    # All allergen state records for this dish, reusing the existing schema.
    allergens: list[DishAllergenResponse]

    # Optional manual "may contain" note.
    may_contain_notes: str | None = None

    # Allows Pydantic to read from SQLAlchemy objects.
    model_config = {
        "from_attributes": True
    }

# Schema used when frontend sends multiple allergen states for one dish.
class DishAllergenBulkUpdate(BaseModel):
    # List of allergen states to save for a dish.
    allergens: list[DishAllergenCreate]

# Schema used when the API returns one change-log entry.
class ChangeLogResponse(BaseModel):
    # Unique ID of the log entry.
    id: int

    # ID of the event this entry belongs to.
    event_id: int

    # Description of what happened.
    message: str

    # Who did it; empty for system actions.
    username: str | None = None

    # When it happened.
    created_at: datetime

    # Allows Pydantic to read from SQLAlchemy objects.
    model_config = {
        "from_attributes": True
    }


# One row in the global logs feed: a change-log entry plus its event name.
class LogEntry(BaseModel):
    id: int
    event_id: int
    # Empty when the event has been deleted/cleaned up.
    event_name: str | None = None
    message: str
    username: str | None = None
    created_at: datetime

    model_config = {
        "from_attributes": True
    }


# ---- Auth schemas ----

# Sent by the frontend to register a new account.
class UserCreate(BaseModel):
    username: str
    password: str
    display_name: str | None = None


# Sent by the frontend to log in.
class LoginRequest(BaseModel):
    username: str
    password: str


# Public view of a user (never includes the password).
class UserResponse(BaseModel):
    id: int
    username: str
    display_name: str

    model_config = {
        "from_attributes": True
    }


# Returned after signup/login: the token plus the user.
class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


# One event row as the dashboard list needs it.
class DashboardEvent(BaseModel):
    # Event ID and name.
    event_id: int
    event_name: str

    # Event date (shown in the all-events view).
    event_date: date

    # Time, room, menu, guests — shown on each row.
    event_time: time
    room: str
    menu_type: str
    guest_count: int

    # Completion info.
    total_dishes: int
    completed_dishes: int
    completion_percentage: int

    # Badge for the row: "incomplete", "ready", "printed", or "reprint".
    display_status: str
    reprint_required: bool


# The whole dashboard payload: counters plus the event rows.
class DashboardResponse(BaseModel):
    # The date this dashboard is for.
    date: date

    # The four top counters.
    total_events: int
    total_dishes: int
    total_allergens: int
    printed_count: int

    # The events scheduled on this date.
    events: list[DashboardEvent]

# One dish inside a standard menu template.
class MenuTemplateDish(BaseModel):
    name: str
    section: str
    dietary_tags: str | None


# A standard menu template: its name, how many dishes, and the dishes.
class MenuTemplate(BaseModel):
    name: str
    dish_count: int
    dishes: list[MenuTemplateDish]


# Body sent when assigning a menu to an event.
class MenuAssign(BaseModel):
    # Must be one of the menu names, e.g. "Menu A".
    menu_name: str
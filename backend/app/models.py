# Imports SQLAlchemy column types and helpers used to define database table fields.
from sqlalchemy import Integer, String, Date, Time, DateTime, Boolean
from sqlalchemy.orm import Mapped, mapped_column
from datetime import datetime, date, time


# Imports Base from database.py so this model becomes part of SQLAlchemy's table system.
from app.database import Base


# Event model represents the events table in the database.
class Event(Base):
    # Defines the actual table name inside the database.
    __tablename__ = "events"

    # Primary key column; each event gets a unique ID automatically.
    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)

    # Event name, for example "Nottingham Tech Summit".
    name: Mapped[str] = mapped_column(String, nullable=False)

    # Date of the event, stored separately so we can filter by today, tomorrow, etc.
    event_date: Mapped[date] = mapped_column(Date, nullable=False)

    # Time of the event, stored separately so the dashboard can show event order.
    event_time: Mapped[time] = mapped_column(Time, nullable=False)

    # Room or venue location, for example "Room 4" or "Banqueting Hall".
    room: Mapped[str] = mapped_column(String, nullable=False)

    # Number of guests attending the event.
    guest_count: Mapped[int] = mapped_column(Integer, nullable=False)

    # Menu type assigned to the event, for now simple text like "Menu A", "Menu B", or "Menu C".
    menu_type: Mapped[str] = mapped_column(String, nullable=False)

    # Current workflow status, for example "draft", "ready", "printed", or "completed".
    status: Mapped[str] = mapped_column(String, default="draft", nullable=False)

    # Version number increases when allergen/menu data changes.
    version: Mapped[int] = mapped_column(Integer, default=1, nullable=False)

    # Timestamp for when this event was created.
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, nullable=False)

    # Timestamp for when this event was marked completed; empty until completed.
    completed_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)

    # Timestamp used for automatic cleanup; usually completed_at plus 48 hours.
    cleanup_after: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)

    # The version number that was current the last time documents were printed.
    # Empty until the event has been printed at least once.
    last_printed_version: Mapped[int | None] = mapped_column(Integer, nullable=True)

    # Timestamp of the most recent print.
    last_printed_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)

    # Name of the user who created this event.
    created_by: Mapped[str | None] = mapped_column(String, nullable=True)

# Dish model represents dishes that belong to an event.
class Dish(Base):
    # Defines the actual table name inside the database.
    __tablename__ = "dishes"

    # Primary key column; each dish gets a unique ID automatically.
    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)

    # Links this dish to one event using the event's ID.
    event_id: Mapped[int] = mapped_column(Integer, nullable=False)

    # Dish name, for example "Tomato & basil soup".
    name: Mapped[str] = mapped_column(String, nullable=False)

    # Dish section, for example "Starter", "Main", "Side", or "Dessert".
    section: Mapped[str] = mapped_column(String, nullable=False)

    # Dietary tags stored as text for now, for example "V,VG,NCGI".
    dietary_tags: Mapped[str | None] = mapped_column(String, nullable=True)

    # Free-text cross-contamination note typed by staff, e.g. "Sesame, Mustard".
    # This is the manual "May contain" box; it is separate from the allergen grid.
    may_contain_notes: Mapped[str | None] = mapped_column(String, nullable=True)

    # Tracks whether allergen entry for this dish is complete.
    is_complete: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

# DishAllergen model stores the allergen state for each dish.
class DishAllergen(Base):
    # Defines the actual table name inside the database.
    __tablename__ = "dish_allergens"

    # Primary key column; each allergen record gets a unique ID.
    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)

    # Links this allergen record to one dish using the dish ID.
    dish_id: Mapped[int] = mapped_column(Integer, nullable=False)

    # Allergen name, for example "Gluten", "Milk", or "Nuts".
    allergen_name: Mapped[str] = mapped_column(String, nullable=False)

    # Allergen state: "absent", "present", or "may_contain".
    state: Mapped[str] = mapped_column(String, default="absent", nullable=False)

# ChangeLog model stores a history of notable changes for one event.
class ChangeLog(Base):
    # Defines the actual table name inside the database.
    __tablename__ = "change_logs"

    # Primary key column; each log entry gets a unique ID.
    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)

    # Links this log entry to one event using the event's ID.
    event_id: Mapped[int] = mapped_column(Integer, nullable=False)

    # Human-readable description of what happened, e.g. "Event created".
    message: Mapped[str] = mapped_column(String, nullable=False)

    # Name of the user who made this change; empty for system actions.
    username: Mapped[str | None] = mapped_column(String, nullable=True)

    # Timestamp for when this change happened.
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, nullable=False)


# User model stores login accounts for staff.
class User(Base):
    # Defines the actual table name inside the database.
    __tablename__ = "users"

    # Primary key column; each user gets a unique ID.
    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)

    # Unique login name.
    username: Mapped[str] = mapped_column(String, unique=True, index=True, nullable=False)

    # Friendly name shown in the change log.
    display_name: Mapped[str] = mapped_column(String, nullable=False)

    # The bcrypt-hashed password; the plain password is never stored.
    hashed_password: Mapped[str] = mapped_column(String, nullable=False)

    # When the account was created.
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, nullable=False)
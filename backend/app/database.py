# Imports SQLAlchemy tools needed to connect to the database and create database sessions/models.
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, DeclarativeBase


# Defines which database we are using; this SQLite file will be created inside the backend folder.
DATABASE_URL = "sqlite:///./allergen_manager.db"


# Creates the main database engine, which is the bridge between our FastAPI app and the SQLite database.
engine = create_engine(
    DATABASE_URL,
    # Allows SQLite to work properly with FastAPI during local development where requests may use different threads.
    connect_args={"check_same_thread": False},
)


# Creates a session factory; we use this to open a fresh database session for each API request.
SessionLocal = sessionmaker(
    # Prevents automatic saving after every change, so we control when data is committed.
    autocommit=False,
    # Prevents automatic syncing before every query, keeping database actions predictable while learning.
    autoflush=False,
    # Connects every session created by SessionLocal to our database engine.
    bind=engine,
)


# Base is the parent class for all database models, such as Event, Dish, and Allergen records.
class Base(DeclarativeBase):
    pass


# Creates and provides one database session to an API endpoint, then safely closes it after the request finishes.
def get_db():
    # Opens a new database session for the current API request.
    db = SessionLocal()
    try:
        # Gives this database session to the endpoint that requested it.
        yield db
    finally:
        # Closes the database session after the request is completed, even if an error happens.
        db.close()
# Imports FastAPI, which is the framework used to create our backend API.
from fastapi import FastAPI
from app.scheduler import start_scheduler
from fastapi.middleware.cors import CORSMiddleware

# Imports the database engine and Base class so FastAPI can create database tables.
from app.database import engine, Base


# Imports models.py so SQLAlchemy becomes aware of all database models, including Event.
from app import models

from app.Routers import Events, dishes, menus, auth, logs

# Creates all database tables defined by models that inherit from Base.
Base.metadata.create_all(bind=engine)


# Creates the FastAPI application object that Uvicorn will run.
app = FastAPI(
    title="Allergen Manager API",
    version="1.0.0",
)

# Allows the frontend (running on a different origin, e.g. http://localhost:5173)
# to call this API from the browser. Without this, the browser blocks the requests.
app.add_middleware(
    CORSMiddleware,
    # During development we allow every origin. Lock this to your real
    # frontend URL before going live, e.g. ["https://allergen.emcc.co.uk"].
    allow_origins=["*"],
    # Keep this False while allow_origins is "*"; browsers reject that combination.
    allow_credentials=False,
    # Allows all HTTP methods (GET, POST, PUT, DELETE, etc.).
    allow_methods=["*"],
    # Allows all request headers (e.g. Content-Type, Authorization).
    allow_headers=["*"],
)

start_scheduler()

app.include_router(auth.router)
app.include_router(Events.router)
app.include_router(dishes.router)
app.include_router(menus.router)
app.include_router(logs.router)

# Static allergen list used by the app; later we can move this into the database if needed.
ALLERGENS = [
    "Celery",
    "Gluten",
    "Crustaceans",
    "Eggs",
    "Fish",
    "Lupin",
    "Milk",
    "Molluscs",
    "Mustard",
    "Nuts",
    "Peanuts",
    "Sesame",
    "Soya",
    "Sulphites",
]


# Root endpoint used to confirm that the API is running.
@app.get("/")
def root():
    return {
        "message": "Allergen Manager API is running"
    }


# Health endpoint used to quickly check that the backend server is alive.
@app.get("/health")
def health_check():
    return {
        "status": "ok"
    }


# Allergen endpoint returns the generic allergen list used across dishes.
@app.get("/allergens")
def get_allergens():
    return {
        "allergens": ALLERGENS
    }

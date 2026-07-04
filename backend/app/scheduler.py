# Imports BackgroundScheduler to run jobs automatically while FastAPI is running.
from apscheduler.schedulers.background import BackgroundScheduler

# Imports SessionLocal so the scheduler can create its own database session.
from app.database import SessionLocal

# Imports cleanup function that deletes expired event data.
from app.services.cleanup import cleanup_expired_events


# Creates the scheduler object.
scheduler = BackgroundScheduler()


# Runs the cleanup job using its own database session.
def run_cleanup_job():
    # Opens a fresh database session for this background job.
    db = SessionLocal()

    try:
        # Runs cleanup and gets deleted event count.
        deleted_count = cleanup_expired_events(db)

        # Prints result in terminal so we know the job ran.
        print(f"Cleanup job completed. Deleted {deleted_count} expired events.")

    finally:
        # Always closes database session after job finishes.
        db.close()


# Starts the scheduler and registers the cleanup job.
def start_scheduler():
    # Adds cleanup job to run every 6 hours.
    scheduler.add_job(
        run_cleanup_job,
        "interval",
        hours=6,
        id="cleanup_expired_events",
        replace_existing=True,
    )

    # Starts scheduler only if it is not already running.
    if not scheduler.running:
        scheduler.start()
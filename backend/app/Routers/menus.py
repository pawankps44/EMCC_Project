# Imports APIRouter to group the menu routes.
from fastapi import APIRouter, HTTPException

# Imports the static menu data and the schemas.
from app import schemas
from app.menu_templates import MENUS


# Creates a router; every route here starts with /menus.
router = APIRouter(
    prefix="/menus",
    tags=["Menus"],
)


# Lists all standard menus with their dish counts and dishes.
@router.get("/", response_model=list[schemas.MenuTemplate])
def get_menus():
    # Builds one MenuTemplate per menu in the static data.
    return [
        {
            "name": name,
            "dish_count": len(dishes),
            "dishes": dishes,
        }
        for name, dishes in MENUS.items()
    ]


# Returns a single menu by name, for previewing before assigning.
@router.get("/{menu_name}", response_model=schemas.MenuTemplate)
def get_menu(menu_name: str):
    # Looks up the menu.
    dishes = MENUS.get(menu_name)

    # Returns 404 if the menu name is not recognised.
    if dishes is None:
        raise HTTPException(status_code=404, detail="Menu not found")

    # Returns the menu detail.
    return {
        "name": menu_name,
        "dish_count": len(dishes),
        "dishes": dishes,
    }
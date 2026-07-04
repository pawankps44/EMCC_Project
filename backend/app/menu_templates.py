# Static standard menu templates (Menu A / B / C).
# Each dish has a name, a section (Starter / Main / Dessert), and dietary tags.
# Allergens are intentionally NOT stored here — they start empty and are filled
# per event by staff inside the app.

MENUS = {
    "Menu A": [
        {"name": "'Nicoise' Salad Romaine, Tomato, Olive, Green Bean & Herbed Potato", "section": "Starter", "dietary_tags": "VG,NCGI"},
        {"name": "Celeriac and Carrot Slaw with Honey & Grain Mustard", "section": "Starter", "dietary_tags": "VG,NCGI"},
        {"name": "Roasted Thigh of Chicken with Maple, Harissa Sauce", "section": "Main", "dietary_tags": "NCGI,DF"},
        {"name": "Moroccan Spiced Chickpea & Mint Falafel, Lime & Coriander Dressing", "section": "Main", "dietary_tags": "VG,NCGI"},
        {"name": "Tikka Spiced Pollock with Roast Peppers", "section": "Main", "dietary_tags": "NCGI,DF"},
        {"name": "Garlic & Paprika Wedges with Gremolata", "section": "Main", "dietary_tags": "VG,NCGI"},
        {"name": "Lemon & Thyme Roasted Courgettes, Spinach & Pumpkin Seeds", "section": "Main", "dietary_tags": "VG,NCGI"},
        {"name": "Vegan Red Velvet Cake", "section": "Dessert", "dietary_tags": "VG"},
        {"name": "Lemon Drizzle Cake", "section": "Dessert", "dietary_tags": "V"},
    ],
    "Menu B": [
        {"name": "Spiced Chickpea, Spinach & Apricot, Quinoa Salad", "section": "Starter", "dietary_tags": "VG,NCGI"},
        {"name": "'Kachumber' Salad Tomato, Cucumber & Red Onion", "section": "Starter", "dietary_tags": "VG,NCGI"},
        {"name": "Lamb Kofta with Tomato Baharat Sauce", "section": "Main", "dietary_tags": "NCGI"},
        {"name": "Roasted Tofu with Green Beans, Mushrooms served in a Black Bean Sauce", "section": "Main", "dietary_tags": "VG"},
        {"name": "Baked Salmon with Sweet Chilli & Spring Onion Glaze", "section": "Main", "dietary_tags": "NCGI"},
        {"name": "Stir Fried Bok Choi with Sesame, Garlic & Ginger", "section": "Main", "dietary_tags": "VG,NCGI"},
        {"name": "Coconut Rice, Coriander and Pickled Raisins", "section": "Main", "dietary_tags": "VG,NCGI"},
        {"name": "Vegan Red Velvet Cake", "section": "Dessert", "dietary_tags": "VG"},
        {"name": "Greek Yoghurt with berry compote and Honey", "section": "Dessert", "dietary_tags": "V"},
        {"name": "Fruit Platter", "section": "Dessert", "dietary_tags": "VG,NCGI"},
    ],
    "Menu C": [
        {"name": "White Bean Panzanella Salad", "section": "Starter", "dietary_tags": "VG,NCGI"},
        {"name": "Korean Style Carrot & Cucumber Salad", "section": "Starter", "dietary_tags": "VG,NCGI"},
        {"name": "Roasted Chicken Skewers with Hot Honey & a Coconut & Lemongrass Sauce", "section": "Main", "dietary_tags": "NCGI,DF"},
        {"name": "Sweet Potato & Bell Pepper Laksa", "section": "Main", "dietary_tags": "VG,NCGI"},
        {"name": "Grilled Mackerel with Soy, Ginger, Horseradish & Lime Cream", "section": "Main", "dietary_tags": "NCGI"},
        {"name": "Arroz Rojo', Mexican Style Fried Rice", "section": "Main", "dietary_tags": "VG,NCGI"},
        {"name": "Maple Tahini Roast Carrots & Butternut Squash", "section": "Main", "dietary_tags": "VG,NCGI"},
    ],
}
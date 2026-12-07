"""Starter Ghana browsing catalog, not a complete locality or boundary dataset.

Region codes use the suffixes of ISO 3166-2:GH. The city list is deliberately
limited to familiar towns and regional capitals. No coordinates or signed
location tokens are manufactured from these reference labels.
"""

GHANA_REGIONS = {
    "AF": ("Ahafo", ("Goaso", "Bechem", "Hwidiem")),
    "AH": ("Ashanti", ("Kumasi", "Obuasi", "Ejisu", "Mampong", "Konongo", "Bekwai", "Offinso")),
    "BO": ("Bono", ("Sunyani", "Berekum", "Dormaa Ahenkro")),
    "BE": ("Bono East", ("Techiman", "Kintampo", "Nkoranza", "Atebubu")),
    "CP": ("Central", ("Cape Coast", "Winneba", "Kasoa", "Elmina", "Mankessim")),
    "EP": ("Eastern", ("Koforidua", "Nkawkaw", "Suhum", "Akim Oda", "Akosombo", "Nsawam")),
    "AA": ("Greater Accra", ("Accra", "Tema", "Madina", "Adenta", "Ashaiman", "Dodowa", "Prampram")),
    "NE": ("North East", ("Nalerigu", "Walewale", "Gambaga")),
    "NP": ("Northern", ("Tamale", "Yendi", "Savelugu")),
    "OT": ("Oti", ("Dambai", "Nkwanta", "Jasikan", "Kete Krachi")),
    "SV": ("Savannah", ("Damongo", "Bole", "Salaga")),
    "UE": ("Upper East", ("Bolgatanga", "Bawku", "Navrongo", "Paga")),
    "UW": ("Upper West", ("Wa", "Lawra", "Nandom", "Tumu")),
    "TV": ("Volta", ("Ho", "Hohoe", "Keta", "Aflao", "Sogakope")),
    "WP": ("Western", ("Sekondi-Takoradi", "Sekondi", "Takoradi", "Tarkwa", "Axim", "Prestea")),
    "WN": ("Western North", ("Sefwi Wiawso", "Bibiani", "Enchi", "Juaboso")),
}


def ghana_states():
    return [
        {"code": code, "name": name}
        for code, (name, _) in sorted(GHANA_REGIONS.items(), key=lambda item: item[1][0])
    ]


def ghana_cities(state="", query=""):
    state = state.upper().removeprefix("GH-")
    needle = query.strip().casefold()
    return sorted({
        city
        for code, (_, cities) in GHANA_REGIONS.items()
        if not state or code == state
        for city in cities
        if not needle or needle in city.casefold()
    }, key=str.casefold)

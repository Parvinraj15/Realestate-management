package com.example.realestatebackend.model;

public enum PropertyType {
    APARTMENT("Apartments"),
    HOUSE("Houses"),
    VILLA("Villas"),
    RESIDENTIAL_LAND("Residential Land"),
    COMMERCIAL_BUILDING("Commercial Buildings"),
    SHOP("Shops"),
    OFFICE_SPACE("Office Spaces");

    private final String displayName;

    PropertyType(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }
}

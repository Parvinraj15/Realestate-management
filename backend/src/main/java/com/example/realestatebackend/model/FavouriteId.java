package com.example.realestatebackend.model;

import java.io.Serializable;
import java.util.Objects;

public class FavouriteId implements Serializable {
    private Long user;
    private Long property;

    public FavouriteId() {}

    public FavouriteId(Long user, Long property) {
        this.user = user;
        this.property = property;
    }

    public Long getUser() { return user; }
    public void setUser(Long user) { this.user = user; }

    public Long getProperty() { return property; }
    public void setProperty(Long property) { this.property = property; }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof FavouriteId that)) return false;
        return Objects.equals(user, that.user) && Objects.equals(property, that.property);
    }

    @Override
    public int hashCode() {
        return Objects.hash(user, property);
    }
}

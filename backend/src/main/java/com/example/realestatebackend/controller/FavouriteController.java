package com.example.realestatebackend.controller;

import com.example.realestatebackend.dto.PropertyResponse;
import com.example.realestatebackend.service.FavouriteService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/favorites")
public class FavouriteController {

    private final FavouriteService favouriteService;

    public FavouriteController(FavouriteService favouriteService) {
        this.favouriteService = favouriteService;
    }

    @PostMapping("/{propertyId}")
    public ResponseEntity<Map<String, Object>> toggleFavourite(
            @PathVariable Long propertyId,
            Authentication authentication) {
        return ResponseEntity.ok(favouriteService.toggleFavourite(propertyId, authentication.getName()));
    }

    @DeleteMapping("/{propertyId}")
    public ResponseEntity<Void> removeFavourite(
            @PathVariable Long propertyId,
            Authentication authentication) {
        favouriteService.removeFavourite(propertyId, authentication.getName());
        return ResponseEntity.noContent().build();
    }

    @GetMapping
    public ResponseEntity<List<PropertyResponse>> listFavourites(Authentication authentication) {
        return ResponseEntity.ok(favouriteService.listFavourites(authentication.getName()));
    }
}

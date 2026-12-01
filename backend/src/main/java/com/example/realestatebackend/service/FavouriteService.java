package com.example.realestatebackend.service;

import com.example.realestatebackend.dto.PropertyResponse;
import com.example.realestatebackend.model.Favourite;
import com.example.realestatebackend.model.Property;
import com.example.realestatebackend.model.User;
import com.example.realestatebackend.repository.FavouriteRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
public class FavouriteService {

    private final FavouriteRepository favouriteRepository;
    private final PropertyService propertyService;
    private final AuthenticationService authService;

    public FavouriteService(
            FavouriteRepository favouriteRepository,
            PropertyService propertyService,
            AuthenticationService authService) {
        this.favouriteRepository = favouriteRepository;
        this.propertyService = propertyService;
        this.authService = authService;
    }

    @Transactional
    public Map<String, Object> toggleFavourite(Long propertyId, String username) {
        User user = authService.getCurrentUser(username);
        Property property = propertyService.findEntity(propertyId);

        if (favouriteRepository.existsByUserIdAndPropertyId(user.getId(), propertyId)) {
            favouriteRepository.deleteByUserIdAndPropertyId(user.getId(), propertyId);
            return Map.of("propertyId", propertyId, "favourited", false, "message", "Removed from favourites");
        }
        favouriteRepository.save(new Favourite(user, property));
        return Map.of("propertyId", propertyId, "favourited", true, "message", "Added to favourites");
    }

    @Transactional
    public void removeFavourite(Long propertyId, String username) {
        User user = authService.getCurrentUser(username);
        favouriteRepository.deleteByUserIdAndPropertyId(user.getId(), propertyId);
    }

    @Transactional(readOnly = true)
    public List<PropertyResponse> listFavourites(String username) {
        User user = authService.getCurrentUser(username);
        return favouriteRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(fav -> propertyService.toResponse(fav.getProperty()))
                .toList();
    }
}

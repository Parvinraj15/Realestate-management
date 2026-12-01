package com.example.realestatebackend.repository;

import com.example.realestatebackend.model.Favourite;
import com.example.realestatebackend.model.FavouriteId;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface FavouriteRepository extends JpaRepository<Favourite, FavouriteId> {
    List<Favourite> findByUserIdOrderByCreatedAtDesc(Long userId);
    boolean existsByUserIdAndPropertyId(Long userId, Long propertyId);
    void deleteByUserIdAndPropertyId(Long userId, Long propertyId);
}

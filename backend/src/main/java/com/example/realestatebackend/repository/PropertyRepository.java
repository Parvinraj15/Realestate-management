package com.example.realestatebackend.repository;

import com.example.realestatebackend.model.Property;
import com.example.realestatebackend.model.PropertyStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import java.util.List;

public interface PropertyRepository extends JpaRepository<Property, Long>, JpaSpecificationExecutor<Property> {
    List<Property> findByOwnerIdOrderByCreatedAtDesc(Long ownerId);
    List<Property> findByStatusAndAvailableTrueOrderByCreatedAtDesc(PropertyStatus status);
    List<Property> findTop6ByStatusAndAvailableTrueAndFeaturedTrueOrderByCreatedAtDesc(PropertyStatus status);
    List<Property> findTop6ByStatusAndAvailableTrueOrderByCreatedAtDesc(PropertyStatus status);
    long countByStatus(PropertyStatus status);
    long countByAvailableTrue();
    long countByStatusAndAvailableTrue(PropertyStatus status);
}

package com.example.realestatebackend.repository;

import com.example.realestatebackend.model.PropertyCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface PropertyCategoryRepository extends JpaRepository<PropertyCategory, Long> {
    Optional<PropertyCategory> findByNameIgnoreCase(String name);
    boolean existsByNameIgnoreCase(String name);
}

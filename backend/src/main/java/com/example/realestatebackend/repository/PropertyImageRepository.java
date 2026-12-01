package com.example.realestatebackend.repository;

import com.example.realestatebackend.model.PropertyImage;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PropertyImageRepository extends JpaRepository<PropertyImage, Long> {
}

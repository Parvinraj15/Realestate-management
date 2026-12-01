package com.example.realestatebackend.dto;

import com.example.realestatebackend.model.PropertyStatus;
import com.example.realestatebackend.model.PropertyType;
import com.example.realestatebackend.model.TransactionType;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record PropertyResponse(
    Long id,
    Long ownerId,
    String ownerName,
    String ownerEmail,
    String ownerPhone,
    Long categoryId,
    String categoryName,
    String title,
    String description,
    PropertyType propertyType,
    String propertyTypeLabel,
    TransactionType transactionType,
    BigDecimal price,
    String address,
    String city,
    String state,
    String pinCode,
    Integer bedrooms,
    Integer bathrooms,
    Double areaSqft,
    String amenities,
    Double latitude,
    Double longitude,
    boolean available,
    boolean featured,
    PropertyStatus status,
    Instant createdAt,
    List<PropertyImageDto> images
) {
    public record PropertyImageDto(Long id, String imageUrl, Integer sortOrder) {}
}

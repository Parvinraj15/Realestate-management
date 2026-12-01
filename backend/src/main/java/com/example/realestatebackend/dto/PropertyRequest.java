package com.example.realestatebackend.dto;

import com.example.realestatebackend.model.PropertyType;
import com.example.realestatebackend.model.TransactionType;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.util.List;

public record PropertyRequest(
    @NotBlank(message = "Title is required")
    String title,

    String description,

    @NotNull(message = "Property type is required")
    PropertyType propertyType,

    @NotNull(message = "Transaction type is required")
    TransactionType transactionType,

    @NotNull(message = "Price is required")
    @DecimalMin(value = "1.0", message = "Price must be greater than 0")
    BigDecimal price,

    @NotBlank(message = "Address is required")
    String address,

    @NotBlank(message = "City is required")
    String city,

    @NotBlank(message = "State is required")
    String state,

    @NotBlank(message = "PIN code is required")
    String pinCode,

    Integer bedrooms,
    Integer bathrooms,
    Double areaSqft,
    String amenities,
    Double latitude,
    Double longitude,
    Boolean available,
    Boolean featured,
    Long categoryId,
    List<String> imageUrls
) {}

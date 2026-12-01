package com.example.realestatebackend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record EnquiryRequest(
    @NotNull(message = "Property ID is required")
    Long propertyId,

    @NotBlank(message = "Name is required")
    String name,

    @NotBlank(message = "Email is required")
    @Email(message = "Valid email is required")
    String email,

    String phone,

    @NotBlank(message = "Message is required")
    String message
) {}

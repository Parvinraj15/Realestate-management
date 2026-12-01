package com.example.realestatebackend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record ContactRequest(
    @NotBlank(message = "Name is required")
    String name,

    @NotBlank(message = "Email is required")
    @Email(message = "Valid email is required")
    String email,

    String phone,

    @NotBlank(message = "Subject is required")
    String subject,

    @NotBlank(message = "Message is required")
    String message
) {}

package com.example.realestatebackend.dto;

import java.time.Instant;

public record UserProfileDto(
    Long id,
    String username,
    String fullName,
    String email,
    String phone,
    String role,
    boolean enabled,
    Instant createdAt
) {}

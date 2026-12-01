package com.example.realestatebackend.dto;

public record AuthResponse(
    String token,
    UserProfileDto user
) {}

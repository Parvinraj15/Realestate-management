package com.example.realestatebackend.dto;

public record AdminDashboardDto(
    long totalUsers,
    long totalProperties,
    long availableProperties,
    long pendingProperties,
    long approvedProperties,
    long rejectedProperties,
    long totalBuyers,
    long totalSellers,
    long totalEnquiries,
    long totalAppointments
) {}

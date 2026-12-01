package com.example.realestatebackend.dto;

import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import java.time.LocalTime;

public record AppointmentRequest(
    @NotNull(message = "Property ID is required")
    Long propertyId,

    @NotNull(message = "Appointment date is required")
    LocalDate appointmentDate,

    @NotNull(message = "Appointment time is required")
    LocalTime appointmentTime,

    String notes
) {}

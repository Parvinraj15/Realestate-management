package com.example.realestatebackend.dto;

import com.example.realestatebackend.model.AppointmentStatus;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;

public record AppointmentResponse(
    Long id,
    Long propertyId,
    String propertyTitle,
    String propertyAddress,
    String propertyCity,
    Long buyerId,
    String buyerName,
    String buyerEmail,
    String buyerPhone,
    Long ownerId,
    String ownerName,
    LocalDate appointmentDate,
    LocalTime appointmentTime,
    String notes,
    AppointmentStatus status,
    Instant createdAt,
    String pdfDownloadUrl,
    boolean emailSent,
    String emailMessage
) {}

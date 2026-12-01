package com.example.realestatebackend.dto;

import com.example.realestatebackend.model.EnquiryStatus;
import java.time.Instant;

public record EnquiryResponse(
    Long id,
    Long propertyId,
    String propertyTitle,
    String propertyCity,
    Long buyerId,
    String buyerUsername,
    Long ownerId,
    String ownerName,
    String name,
    String email,
    String phone,
    String message,
    EnquiryStatus status,
    String ownerReply,
    Instant createdAt,
    String pdfDownloadUrl,
    boolean emailSent,
    String emailMessage
) {}

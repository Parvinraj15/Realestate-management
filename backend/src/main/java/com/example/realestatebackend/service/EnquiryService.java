package com.example.realestatebackend.service;

import com.example.realestatebackend.dto.EnquiryRequest;
import com.example.realestatebackend.dto.EnquiryResponse;
import com.example.realestatebackend.exception.ForbiddenException;
import com.example.realestatebackend.exception.ResourceNotFoundException;
import com.example.realestatebackend.model.*;
import com.example.realestatebackend.repository.EnquiryRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class EnquiryService {

    private final EnquiryRepository enquiryRepository;
    private final PropertyService propertyService;
    private final AuthenticationService authService;
    private final PdfReportService pdfReportService;
    private final EmailNotificationService emailNotificationService;

    public EnquiryService(
            EnquiryRepository enquiryRepository,
            PropertyService propertyService,
            AuthenticationService authService,
            PdfReportService pdfReportService,
            EmailNotificationService emailNotificationService) {
        this.enquiryRepository = enquiryRepository;
        this.propertyService = propertyService;
        this.authService = authService;
        this.pdfReportService = pdfReportService;
        this.emailNotificationService = emailNotificationService;
    }

    @Transactional
    public EnquiryResponse create(EnquiryRequest request, String username) {
        User buyer = authService.getCurrentUser(username);
        Property property = propertyService.findEntity(request.propertyId());

        Enquiry enquiry = new Enquiry();
        enquiry.setProperty(property);
        enquiry.setBuyer(buyer);
        enquiry.setName(request.name().trim());
        enquiry.setEmail(request.email().trim());
        enquiry.setPhone(request.phone() != null ? request.phone().trim() : buyer.getPhone());
        enquiry.setMessage(request.message().trim());
        enquiry.setStatus(EnquiryStatus.NEW);

        Enquiry saved = enquiryRepository.save(enquiry);
        PdfReportService.GeneratedPdf pdf = pdfReportService.createEnquiryPdf(saved);
        EmailNotificationService.MailDeliveryResult mailResult = emailNotificationService.sendPdfAttachment(
                property.getOwner().getEmail(),
                "Crest View Reality Vilas",
                "New enquiry from " + saved.getName() + " (" + saved.getEmail() + ") for " + property.getTitle() + ".\n\nPDF summary attached.",
                pdf
        );
        return toResponse(saved, pdf.downloadUrl(), mailResult.emailSent(), mailResult.message());
    }

    @Transactional(readOnly = true)
    public List<EnquiryResponse> listForCurrentUser(String username) {
        User user = authService.getCurrentUser(username);
        if (AuthenticationService.hasRole(user, "ADMIN")) {
            return enquiryRepository.findAllByOrderByCreatedAtDesc().stream().map(this::toResponse).toList();
        }
        if (AuthenticationService.hasRole(user, "OWNER")) {
            return enquiryRepository.findByPropertyOwnerIdOrderByCreatedAtDesc(user.getId())
                    .stream().map(this::toResponse).toList();
        }
        return enquiryRepository.findByBuyerIdOrderByCreatedAtDesc(user.getId())
                .stream().map(this::toResponse).toList();
    }

    @Transactional
    public EnquiryResponse updateStatus(Long id, EnquiryStatus status, String ownerReply, String username) {
        Enquiry enquiry = enquiryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Enquiry not found"));
        User user = authService.getCurrentUser(username);

        boolean isOwner = enquiry.getProperty().getOwner().getId().equals(user.getId());
        boolean isAdmin = AuthenticationService.hasRole(user, "ADMIN");
        if (!isOwner && !isAdmin) {
            throw new ForbiddenException("Only the property owner or admin can update enquiry status");
        }

        enquiry.setStatus(status);
        if (ownerReply != null && !ownerReply.isBlank()) {
            enquiry.setOwnerReply(ownerReply.trim());
        }
        return toResponse(enquiryRepository.save(enquiry));
    }

    public EnquiryResponse toResponse(Enquiry e) {
        return toResponse(e, null, false, null);
    }

    public EnquiryResponse toResponse(Enquiry e, String pdfDownloadUrl, boolean emailSent, String emailMessage) {
        return new EnquiryResponse(
                e.getId(),
                e.getProperty().getId(),
                e.getProperty().getTitle(),
                e.getProperty().getCity(),
                e.getBuyer().getId(),
                e.getBuyer().getUsername(),
                e.getProperty().getOwner().getId(),
                e.getProperty().getOwner().getFullName(),
                e.getName(),
                e.getEmail(),
                e.getPhone(),
                e.getMessage(),
                e.getStatus(),
                e.getOwnerReply(),
                e.getCreatedAt(),
                pdfDownloadUrl,
                emailSent,
                emailMessage
        );
    }
}

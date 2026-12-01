package com.example.realestatebackend.service;

import com.example.realestatebackend.dto.AppointmentRequest;
import com.example.realestatebackend.dto.AppointmentResponse;
import com.example.realestatebackend.exception.BadRequestException;
import com.example.realestatebackend.exception.ForbiddenException;
import com.example.realestatebackend.exception.ResourceNotFoundException;
import com.example.realestatebackend.model.*;
import com.example.realestatebackend.repository.AppointmentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final PropertyService propertyService;
    private final AuthenticationService authService;
    private final PdfReportService pdfReportService;
    private final EmailNotificationService emailNotificationService;

    public AppointmentService(
            AppointmentRepository appointmentRepository,
            PropertyService propertyService,
            AuthenticationService authService,
            PdfReportService pdfReportService,
            EmailNotificationService emailNotificationService) {
        this.appointmentRepository = appointmentRepository;
        this.propertyService = propertyService;
        this.authService = authService;
        this.pdfReportService = pdfReportService;
        this.emailNotificationService = emailNotificationService;
    }

    @Transactional
    public AppointmentResponse create(AppointmentRequest request, String username) {
        if (request.appointmentDate().isBefore(LocalDate.now())) {
            throw new BadRequestException("Appointment date cannot be in the past");
        }
        User buyer = authService.getCurrentUser(username);
        Property property = propertyService.findEntity(request.propertyId());

        Appointment appointment = new Appointment();
        appointment.setProperty(property);
        appointment.setBuyer(buyer);
        appointment.setAppointmentDate(request.appointmentDate());
        appointment.setAppointmentTime(request.appointmentTime());
        appointment.setNotes(request.notes() != null ? request.notes().trim() : null);
        appointment.setStatus(AppointmentStatus.PENDING);

        Appointment saved = appointmentRepository.save(appointment);
        PdfReportService.GeneratedPdf pdf = pdfReportService.createAppointmentPdf(saved);
        EmailNotificationService.MailDeliveryResult mailResult = emailNotificationService.sendPdfAttachment(
                property.getOwner().getEmail(),
                "Crest View Reality Vilas",
                "New visit appointment requested by " + buyer.getFullName() + " for " + saved.getAppointmentDate() + " at " + saved.getAppointmentTime() + ".\n\nPDF summary attached.",
                pdf
        );
        return toResponse(saved, pdf.downloadUrl(), mailResult.emailSent(), mailResult.message());
    }

    @Transactional(readOnly = true)
    public List<AppointmentResponse> listForCurrentUser(String username) {
        User user = authService.getCurrentUser(username);
        if (AuthenticationService.hasRole(user, "ADMIN")) {
            return appointmentRepository.findAllByOrderByCreatedAtDesc().stream().map(this::toResponse).toList();
        }
        if (AuthenticationService.hasRole(user, "OWNER")) {
            return appointmentRepository.findByPropertyOwnerIdOrderByCreatedAtDesc(user.getId())
                    .stream().map(this::toResponse).toList();
        }
        return appointmentRepository.findByBuyerIdOrderByCreatedAtDesc(user.getId())
                .stream().map(this::toResponse).toList();
    }

    @Transactional
    public AppointmentResponse updateStatus(Long id, AppointmentStatus status, String username) {
        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found"));
        User user = authService.getCurrentUser(username);

        boolean isOwner = appointment.getProperty().getOwner().getId().equals(user.getId());
        boolean isAdmin = AuthenticationService.hasRole(user, "ADMIN");
        if (!isOwner && !isAdmin) {
            throw new ForbiddenException("Only the property owner or admin can update appointment status");
        }

        appointment.setStatus(status);
        return toResponse(appointmentRepository.save(appointment));
    }

    public AppointmentResponse toResponse(Appointment a) {
        return toResponse(a, null, false, null);
    }

    public AppointmentResponse toResponse(Appointment a, String pdfDownloadUrl, boolean emailSent, String emailMessage) {
        return new AppointmentResponse(
                a.getId(),
                a.getProperty().getId(),
                a.getProperty().getTitle(),
                a.getProperty().getAddress(),
                a.getProperty().getCity(),
                a.getBuyer().getId(),
                a.getBuyer().getFullName(),
                a.getBuyer().getEmail(),
                a.getBuyer().getPhone(),
                a.getProperty().getOwner().getId(),
                a.getProperty().getOwner().getFullName(),
                a.getAppointmentDate(),
                a.getAppointmentTime(),
                a.getNotes(),
                a.getStatus(),
                a.getCreatedAt(),
                pdfDownloadUrl,
                emailSent,
                emailMessage
        );
    }
}

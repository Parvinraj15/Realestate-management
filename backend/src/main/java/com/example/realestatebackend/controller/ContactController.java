package com.example.realestatebackend.controller;

import com.example.realestatebackend.dto.ContactRequest;
import com.example.realestatebackend.service.EmailNotificationService;
import com.example.realestatebackend.service.PdfReportService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/contact")
public class ContactController {

    private static final String EMAIL_TITLE = "Crest View Reality Vilas";

    private final PdfReportService pdfReportService;
    private final EmailNotificationService emailNotificationService;

    public ContactController(
            PdfReportService pdfReportService,
            EmailNotificationService emailNotificationService) {
        this.pdfReportService = pdfReportService;
        this.emailNotificationService = emailNotificationService;
    }

    @PostMapping("/pdf")
    public ResponseEntity<Map<String, Object>> generatePdfOnly(@Valid @RequestBody ContactRequest request) {
        PdfReportService.GeneratedPdf pdf = pdfReportService.createContactPdf(request);
        return ResponseEntity.ok(Map.of(
                "submitted", true,
                "pdfFilename", pdf.filename(),
                "pdfDownloadUrl", pdf.downloadUrl(),
                "message", "PDF receipt generated (" + pdf.filename() + ")."
        ));
    }

    @PostMapping({ "", "/send-email" })
    public ResponseEntity<Map<String, Object>> submitAndSendEmail(@Valid @RequestBody ContactRequest request) {
        PdfReportService.GeneratedPdf pdf = pdfReportService.createContactPdf(request);
        String body = "New Contact Inquiry from " + request.name()
                + " (" + request.email() + ")\n"
                + "Phone: " + (request.phone() != null ? request.phone() : "Not provided") + "\n"
                + "Subject: " + request.subject() + "\n\n"
                + "Message:\n" + request.message()
                + "\n\nThe formatted PDF receipt is attached.";

        EmailNotificationService.MailDeliveryResult mailResult =
                emailNotificationService.sendPdfAttachment(
                        null,
                        EMAIL_TITLE,
                        body,
                        pdf);

        return ResponseEntity.ok(Map.of(
                "submitted", true,
                "emailSent", mailResult.emailSent(),
                "emailTitle", EMAIL_TITLE,
                "message", mailResult.message(),
                "pdfFilename", pdf.filename(),
                "pdfDownloadUrl", pdf.downloadUrl()
        ));
    }
}

package com.example.realestatebackend.service;

import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

@Service
public class EmailNotificationService {

    private static final Logger log = LoggerFactory.getLogger(EmailNotificationService.class);

    private final ObjectProvider<JavaMailSender> mailSenderProvider;
    private final String mailUsername;
    private final String defaultNotificationEmail;

    public EmailNotificationService(
            ObjectProvider<JavaMailSender> mailSenderProvider,
            @Value("${spring.mail.username:}") String mailUsername,
            @Value("${app.notification-email:}") String defaultNotificationEmail) {
        this.mailSenderProvider = mailSenderProvider;
        this.mailUsername = mailUsername != null ? mailUsername.trim() : "";
        this.defaultNotificationEmail = defaultNotificationEmail != null ? defaultNotificationEmail.trim() : "";
    }

    public MailDeliveryResult sendPdfAttachment(
            String overrideRecipient,
            String subject,
            String bodyText,
            PdfReportService.GeneratedPdf pdf) {

        String recipient = !defaultNotificationEmail.isBlank()
                ? defaultNotificationEmail
                : (overrideRecipient != null ? overrideRecipient.trim() : "");

        JavaMailSender mailSender = mailSenderProvider.getIfAvailable();
        if (mailSender == null || mailUsername.isBlank() || recipient.isBlank()) {
            log.info("SMTP not configured; generated PDF saved at {} (recipient={})", pdf.filename(), recipient);
            return new MailDeliveryResult(
                    false,
                    "PDF generated (" + pdf.filename() + "). Configure MAIL_USERNAME, MAIL_PASSWORD, and APP_NOTIFICATION_EMAIL to enable live SMTP email delivery."
            );
        }

        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(mailUsername);
            helper.setTo(recipient);
            helper.setSubject(subject);
            helper.setText(bodyText, false);
            helper.addAttachment(pdf.filename(), new ByteArrayResource(pdf.bytes()), "application/pdf");
            mailSender.send(message);

            return new MailDeliveryResult(true, "Details sent to " + recipient + " as PDF attachment (" + pdf.filename() + ").");
        } catch (Exception ex) {
            log.warn("Failed to send email with PDF {}: {}", pdf.filename(), ex.getMessage());
            return new MailDeliveryResult(
                    false,
                    "PDF generated (" + pdf.filename() + "), but SMTP delivery failed: " + ex.getMessage()
            );
        }
    }

    public record MailDeliveryResult(boolean emailSent, String message) {}
}

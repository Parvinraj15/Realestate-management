package com.example.realestatebackend.service;

import com.example.realestatebackend.dto.ContactRequest;
import com.example.realestatebackend.model.Appointment;
import com.example.realestatebackend.model.Enquiry;
import com.example.realestatebackend.model.Property;
import com.lowagie.text.*;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;

@Service
public class PdfReportService {

    private static final Color NAVY = new Color(10, 31, 68);
    private static final Color GOLD = new Color(212, 175, 55);
    private static final Color LIGHT_BG = new Color(243, 246, 251);
    private static final DateTimeFormatter TS_FORMAT =
            DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss z").withZone(ZoneId.systemDefault());

    private final Path pdfDir;

    public PdfReportService(@Value("${app.pdf-dir:generated-pdfs}") String pdfDirPath) {
        this.pdfDir = Paths.get(pdfDirPath).toAbsolutePath().normalize();
        try {
            Files.createDirectories(this.pdfDir);
        } catch (IOException ex) {
            throw new IllegalStateException("Could not initialize PDF output directory", ex);
        }
    }

    public GeneratedPdf createContactPdf(ContactRequest req) {
        Map<String, String> rows = new LinkedHashMap<>();
        rows.put("Submission Type", "Contact Us Inquiry");
        rows.put("Sender Name", req.name());
        rows.put("Sender Email", req.email());
        rows.put("Phone", req.phone() != null && !req.phone().isBlank() ? req.phone() : "Not provided");
        rows.put("Subject", req.subject());
        rows.put("Message", req.message());
        rows.put("Submitted At", TS_FORMAT.format(java.time.Instant.now()));
        return generateAndSave("contact", "Contact Inquiry Details", rows);
    }

    public GeneratedPdf createEnquiryPdf(Enquiry e) {
        Map<String, String> rows = new LinkedHashMap<>();
        rows.put("Submission Type", "Property Enquiry #" + e.getId());
        rows.put("Property", e.getProperty().getTitle());
        rows.put("Property Location", e.getProperty().getAddress() + ", " + e.getProperty().getCity() + ", " + e.getProperty().getState());
        rows.put("Property Price", "Rs. " + e.getProperty().getPrice());
        rows.put("Buyer Name", e.getName());
        rows.put("Buyer Email", e.getEmail());
        rows.put("Buyer Phone", e.getPhone() != null && !e.getPhone().isBlank() ? e.getPhone() : "Not provided");
        rows.put("Message", e.getMessage());
        rows.put("Status", e.getStatus().name());
        rows.put("Submitted At", TS_FORMAT.format(e.getCreatedAt()));
        return generateAndSave("enquiry-" + e.getId(), "Property Enquiry Summary", rows);
    }

    public GeneratedPdf createAppointmentPdf(Appointment a) {
        Map<String, String> rows = new LinkedHashMap<>();
        rows.put("Submission Type", "Property Visit Booking #" + a.getId());
        rows.put("Property", a.getProperty().getTitle());
        rows.put("Property Location", a.getProperty().getAddress() + ", " + a.getProperty().getCity() + ", " + a.getProperty().getState());
        rows.put("Buyer Name", a.getBuyer().getFullName());
        rows.put("Buyer Email", a.getBuyer().getEmail());
        rows.put("Buyer Phone", a.getBuyer().getPhone() != null ? a.getBuyer().getPhone() : "Not provided");
        rows.put("Visit Date", a.getAppointmentDate().toString());
        rows.put("Visit Time", a.getAppointmentTime().toString());
        rows.put("Notes", a.getNotes() != null && !a.getNotes().isBlank() ? a.getNotes() : "None");
        rows.put("Status", a.getStatus().name());
        rows.put("Booked At", TS_FORMAT.format(a.getCreatedAt()));
        return generateAndSave("appointment-" + a.getId(), "Property Visit Booking Summary", rows);
    }

    public GeneratedPdf createPropertyBrochurePdf(Property p) {
        Map<String, String> rows = new LinkedHashMap<>();
        rows.put("Property ID", "#" + p.getId());
        rows.put("Title", p.getTitle());
        rows.put("Category", p.getPropertyType().getDisplayName());
        rows.put("Listing Type", p.getTransactionType().name());
        rows.put("Price", "Rs. " + p.getPrice() + (p.getTransactionType().name().equals("RENT") ? " / month" : ""));
        rows.put("Address", p.getAddress() + ", " + p.getCity() + ", " + p.getState() + " - " + p.getPinCode());
        rows.put("Bedrooms / Baths", (p.getBedrooms() != null ? p.getBedrooms() : 0) + " Beds / " + (p.getBathrooms() != null ? p.getBathrooms() : 0) + " Baths");
        rows.put("Area", (p.getAreaSqft() != null ? p.getAreaSqft() : 0) + " Sq. Ft.");
        rows.put("Amenities", p.getAmenities() != null && !p.getAmenities().isBlank() ? p.getAmenities() : "Standard");
        rows.put("Description", p.getDescription() != null ? p.getDescription() : "");
        if (p.getLatitude() != null && p.getLongitude() != null) {
            rows.put("Google Maps", "https://www.google.com/maps/search/?api=1&query=" + p.getLatitude() + "," + p.getLongitude());
        }
        rows.put("Owner / Agent", p.getOwner().getFullName());
        rows.put("Contact Email", p.getOwner().getEmail());
        rows.put("Contact Phone", p.getOwner().getPhone() != null ? p.getOwner().getPhone() : "+91 9025084941");
        return generateAndSave("brochure-property-" + p.getId(), "Official Property & Land Brochure", rows);
    }

    public Path resolvePdfPath(String filename) {
        Path resolved = pdfDir.resolve(filename).normalize();
        if (!resolved.startsWith(pdfDir) || !Files.exists(resolved)) {
            return null;
        }
        return resolved;
    }

    private GeneratedPdf generateAndSave(String prefix, String heading, Map<String, String> rows) {
        try (ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
            Document document = new Document(PageSize.A4, 40, 40, 40, 40);
            PdfWriter.getInstance(document, baos);
            document.open();

            Font brandFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 20, GOLD);
            Font subBrandFont = FontFactory.getFont(FontFactory.HELVETICA, 10, Color.WHITE);

            PdfPTable header = new PdfPTable(1);
            header.setWidthPercentage(100);
            PdfPCell headerCell = new PdfPCell();
            headerCell.setBackgroundColor(NAVY);
            headerCell.setPadding(16);
            headerCell.setBorder(Rectangle.NO_BORDER);
            headerCell.addElement(new Paragraph("CrestView Realty", brandFont));
            headerCell.addElement(new Paragraph("Real Estate Management System — Official Submission Record", subBrandFont));
            header.addCell(headerCell);
            document.add(header);

            Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 15, NAVY);
            Paragraph title = new Paragraph(heading, titleFont);
            title.setSpacingBefore(18);
            title.setSpacingAfter(12);
            document.add(title);

            PdfPTable table = new PdfPTable(new float[]{1.4f, 2.6f});
            table.setWidthPercentage(100);
            Font keyFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10, NAVY);
            Font valFont = FontFactory.getFont(FontFactory.HELVETICA, 10, Color.DARK_GRAY);

            boolean alternate = false;
            for (Map.Entry<String, String> entry : rows.entrySet()) {
                PdfPCell kCell = new PdfPCell(new Phrase(entry.getKey(), keyFont));
                kCell.setPadding(9);
                kCell.setBorderColor(new Color(220, 226, 235));
                kCell.setBackgroundColor(alternate ? LIGHT_BG : Color.WHITE);

                PdfPCell vCell = new PdfPCell(new Phrase(entry.getValue() != null ? entry.getValue() : "", valFont));
                vCell.setPadding(9);
                vCell.setBorderColor(new Color(220, 226, 235));
                vCell.setBackgroundColor(alternate ? LIGHT_BG : Color.WHITE);

                table.addCell(kCell);
                table.addCell(vCell);
                alternate = !alternate;
            }
            document.add(table);

            Font footerFont = FontFactory.getFont(FontFactory.HELVETICA_OBLIQUE, 9, Color.GRAY);
            Paragraph footer = new Paragraph(
                    "Generated automatically by CrestView Realty. Keep this PDF for your records.",
                    footerFont);
            footer.setSpacingBefore(20);
            document.add(footer);

            document.close();

            byte[] bytes = baos.toByteArray();
            String filename = prefix + "-" + UUID.randomUUID().toString().substring(0, 8) + ".pdf";
            Path target = pdfDir.resolve(filename);
            Files.write(target, bytes);

            return new GeneratedPdf(filename, "/api/pdfs/" + filename, bytes);
        } catch (Exception ex) {
            throw new IllegalStateException("Failed to generate PDF document", ex);
        }
    }

    public record GeneratedPdf(String filename, String downloadUrl, byte[] bytes) {}
}

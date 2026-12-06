package com.example.realestatebackend.controller;

import com.example.realestatebackend.dto.PropertyRequest;
import com.example.realestatebackend.dto.PropertyResponse;
import com.example.realestatebackend.model.Property;
import com.example.realestatebackend.service.PdfReportService;
import com.example.realestatebackend.service.PropertyService;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/properties")
public class PropertyController {

    private final PropertyService propertyService;
    private final PdfReportService pdfReportService;

    public PropertyController(PropertyService propertyService, PdfReportService pdfReportService) {
        this.propertyService = propertyService;
        this.pdfReportService = pdfReportService;
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('OWNER', 'ADMIN')")
    public ResponseEntity<PropertyResponse> create(
            @Valid @RequestBody PropertyRequest request,
            Authentication authentication) {
        return ResponseEntity.ok(propertyService.create(request, authentication.getName()));
    }

    @PostMapping("/{id}/images")
    @PreAuthorize("hasAnyRole('OWNER', 'ADMIN')")
    public ResponseEntity<PropertyResponse> uploadImages(
            @PathVariable Long id,
            @RequestParam("files") List<MultipartFile> files,
            Authentication authentication) {
        return ResponseEntity.ok(propertyService.addUploadedImages(id, files, authentication.getName()));
    }

    @GetMapping
    public ResponseEntity<List<PropertyResponse>> listAll() {
        return ResponseEntity.ok(propertyService.listPublicAvailable());
    }

    @GetMapping("/featured")
    public ResponseEntity<List<PropertyResponse>> featured() {
        return ResponseEntity.ok(propertyService.listFeatured());
    }

    @GetMapping("/recent")
    public ResponseEntity<List<PropertyResponse>> recent() {
        return ResponseEntity.ok(propertyService.listRecent());
    }

    @GetMapping("/my")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<PropertyResponse>> myProperties(Authentication authentication) {
        return ResponseEntity.ok(propertyService.listMyProperties(authentication.getName()));
    }

    @GetMapping("/search")
    public ResponseEntity<List<PropertyResponse>> search(
            @RequestParam(required = false) String location,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String transaction,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) Integer bedrooms,
            @RequestParam(required = false, defaultValue = "newest") String sort) {
        return ResponseEntity.ok(propertyService.search(
                location, type, categoryId, transaction, minPrice, maxPrice, bedrooms, sort));
    }

    @GetMapping("/{id}")
    public ResponseEntity<PropertyResponse> getById(@PathVariable Long id, Authentication authentication) {
        String username = authentication != null ? authentication.getName() : null;
        return ResponseEntity.ok(propertyService.getById(id, username));
    }

    @GetMapping("/{id}/brochure")
    public ResponseEntity<byte[]> downloadBrochure(@PathVariable Long id) {
        Property property = propertyService.findEntity(id);
        PdfReportService.GeneratedPdf pdf = pdfReportService.createPropertyBrochurePdf(property);
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"property-" + id + "-brochure.pdf\"")
                .body(pdf.bytes());
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('OWNER', 'ADMIN')")
    public ResponseEntity<PropertyResponse> update(
            @PathVariable Long id,
            @Valid @RequestBody PropertyRequest request,
            Authentication authentication) {
        return ResponseEntity.ok(propertyService.update(id, request, authentication.getName()));
    }

    @PatchMapping("/{id}/availability")
    @PreAuthorize("hasAnyRole('OWNER', 'ADMIN')")
    public ResponseEntity<PropertyResponse> toggleAvailability(
            @PathVariable Long id,
            @RequestBody Map<String, Boolean> body,
            Authentication authentication) {
        boolean available = Boolean.TRUE.equals(body.get("available"));
        return ResponseEntity.ok(propertyService.toggleAvailability(id, available, authentication.getName()));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('OWNER', 'ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable Long id, Authentication authentication) {
        propertyService.delete(id, authentication.getName());
        return ResponseEntity.noContent().build();
    }
}

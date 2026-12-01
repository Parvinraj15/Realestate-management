package com.example.realestatebackend.controller;

import com.example.realestatebackend.dto.EnquiryRequest;
import com.example.realestatebackend.dto.EnquiryResponse;
import com.example.realestatebackend.model.EnquiryStatus;
import com.example.realestatebackend.service.EnquiryService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/enquiries")
public class EnquiryController {

    private final EnquiryService enquiryService;

    public EnquiryController(EnquiryService enquiryService) {
        this.enquiryService = enquiryService;
    }

    @PostMapping
    public ResponseEntity<EnquiryResponse> create(
            @Valid @RequestBody EnquiryRequest request,
            Authentication authentication) {
        return ResponseEntity.ok(enquiryService.create(request, authentication.getName()));
    }

    @GetMapping
    public ResponseEntity<List<EnquiryResponse>> list(Authentication authentication) {
        return ResponseEntity.ok(enquiryService.listForCurrentUser(authentication.getName()));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('OWNER', 'ADMIN')")
    public ResponseEntity<EnquiryResponse> updateStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> body,
            Authentication authentication) {
        EnquiryStatus status = EnquiryStatus.valueOf(body.getOrDefault("status", "VIEWED").toUpperCase());
        String reply = body.get("ownerReply");
        return ResponseEntity.ok(enquiryService.updateStatus(id, status, reply, authentication.getName()));
    }
}

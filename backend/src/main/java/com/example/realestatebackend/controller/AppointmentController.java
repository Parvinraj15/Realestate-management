package com.example.realestatebackend.controller;

import com.example.realestatebackend.dto.AppointmentRequest;
import com.example.realestatebackend.dto.AppointmentResponse;
import com.example.realestatebackend.model.AppointmentStatus;
import com.example.realestatebackend.service.AppointmentService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/appointments")
public class AppointmentController {

    private final AppointmentService appointmentService;

    public AppointmentController(AppointmentService appointmentService) {
        this.appointmentService = appointmentService;
    }

    @PostMapping
    public ResponseEntity<AppointmentResponse> create(
            @Valid @RequestBody AppointmentRequest request,
            Authentication authentication) {
        return ResponseEntity.ok(appointmentService.create(request, authentication.getName()));
    }

    @GetMapping
    public ResponseEntity<List<AppointmentResponse>> list(Authentication authentication) {
        return ResponseEntity.ok(appointmentService.listForCurrentUser(authentication.getName()));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('OWNER', 'ADMIN')")
    public ResponseEntity<AppointmentResponse> updateStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> body,
            Authentication authentication) {
        AppointmentStatus status = AppointmentStatus.valueOf(body.getOrDefault("status", "ACCEPTED").toUpperCase());
        return ResponseEntity.ok(appointmentService.updateStatus(id, status, authentication.getName()));
    }
}

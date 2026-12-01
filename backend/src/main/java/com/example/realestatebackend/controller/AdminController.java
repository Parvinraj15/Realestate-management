package com.example.realestatebackend.controller;

import com.example.realestatebackend.dto.*;
import com.example.realestatebackend.model.PropertyStatus;
import com.example.realestatebackend.service.AdminService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<AdminDashboardDto> getDashboard() {
        return ResponseEntity.ok(adminService.getDashboardStats());
    }

    @GetMapping("/users")
    public ResponseEntity<List<UserProfileDto>> listUsers() {
        return ResponseEntity.ok(adminService.listUsers());
    }

    @PatchMapping("/users/{id}/toggle")
    public ResponseEntity<UserProfileDto> toggleUser(@PathVariable Long id, Authentication authentication) {
        return ResponseEntity.ok(adminService.toggleUserEnabled(id, authentication.getName()));
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<Void> deleteUser(@PathVariable Long id, Authentication authentication) {
        adminService.deleteUser(id, authentication.getName());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/properties")
    public ResponseEntity<List<PropertyResponse>> listProperties() {
        return ResponseEntity.ok(adminService.listAllProperties());
    }

    @PatchMapping("/properties/{id}/status")
    public ResponseEntity<PropertyResponse> updatePropertyStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {
        PropertyStatus status = PropertyStatus.valueOf(body.getOrDefault("status", "APPROVED").toUpperCase());
        return ResponseEntity.ok(adminService.updatePropertyStatus(id, status));
    }

    @GetMapping("/enquiries")
    public ResponseEntity<List<EnquiryResponse>> listEnquiries() {
        return ResponseEntity.ok(adminService.listAllEnquiries());
    }

    @GetMapping("/appointments")
    public ResponseEntity<List<AppointmentResponse>> listAppointments() {
        return ResponseEntity.ok(adminService.listAllAppointments());
    }
}

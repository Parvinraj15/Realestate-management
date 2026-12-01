package com.example.realestatebackend.service;

import com.example.realestatebackend.dto.*;
import com.example.realestatebackend.exception.BadRequestException;
import com.example.realestatebackend.exception.ResourceNotFoundException;
import com.example.realestatebackend.model.Property;
import com.example.realestatebackend.model.PropertyStatus;
import com.example.realestatebackend.model.User;
import com.example.realestatebackend.repository.*;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AdminService {

    private final UserRepository userRepository;
    private final PropertyRepository propertyRepository;
    private final EnquiryRepository enquiryRepository;
    private final AppointmentRepository appointmentRepository;
    private final PropertyService propertyService;
    private final EnquiryService enquiryService;
    private final AppointmentService appointmentService;

    public AdminService(
            UserRepository userRepository,
            PropertyRepository propertyRepository,
            EnquiryRepository enquiryRepository,
            AppointmentRepository appointmentRepository,
            PropertyService propertyService,
            EnquiryService enquiryService,
            AppointmentService appointmentService) {
        this.userRepository = userRepository;
        this.propertyRepository = propertyRepository;
        this.enquiryRepository = enquiryRepository;
        this.appointmentRepository = appointmentRepository;
        this.propertyService = propertyService;
        this.enquiryService = enquiryService;
        this.appointmentService = appointmentService;
    }

    @Transactional(readOnly = true)
    public AdminDashboardDto getDashboardStats() {
        return new AdminDashboardDto(
                userRepository.count(),
                propertyRepository.count(),
                propertyRepository.countByStatusAndAvailableTrue(PropertyStatus.APPROVED),
                propertyRepository.countByStatus(PropertyStatus.PENDING),
                propertyRepository.countByStatus(PropertyStatus.APPROVED),
                propertyRepository.countByStatus(PropertyStatus.REJECTED),
                userRepository.countByRoleName("BUYER"),
                userRepository.countByRoleName("OWNER"),
                enquiryRepository.count(),
                appointmentRepository.count()
        );
    }

    @Transactional(readOnly = true)
    public List<UserProfileDto> listUsers() {
        return userRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt"))
                .stream()
                .map(AuthenticationService::toProfileDto)
                .toList();
    }

    @Transactional
    public UserProfileDto toggleUserEnabled(Long id, String currentAdminUsername) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        if (user.getUsername().equalsIgnoreCase(currentAdminUsername)) {
            throw new BadRequestException("You cannot disable your own admin account");
        }
        user.setEnabled(!user.isEnabled());
        return AuthenticationService.toProfileDto(userRepository.save(user));
    }

    @Transactional
    public void deleteUser(Long id, String currentAdminUsername) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        if (user.getUsername().equalsIgnoreCase(currentAdminUsername)) {
            throw new BadRequestException("You cannot delete your own admin account");
        }
        userRepository.delete(user);
    }

    @Transactional(readOnly = true)
    public List<PropertyResponse> listAllProperties() {
        return propertyRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt"))
                .stream()
                .map(propertyService::toResponse)
                .toList();
    }

    @Transactional
    public PropertyResponse updatePropertyStatus(Long id, PropertyStatus status) {
        Property property = propertyService.findEntity(id);
        property.setStatus(status);
        return propertyService.toResponse(propertyRepository.save(property));
    }

    @Transactional(readOnly = true)
    public List<EnquiryResponse> listAllEnquiries() {
        return enquiryRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(enquiryService::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<AppointmentResponse> listAllAppointments() {
        return appointmentRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(appointmentService::toResponse)
                .toList();
    }
}

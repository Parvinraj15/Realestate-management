package com.example.realestatebackend.service;

import com.example.realestatebackend.dto.*;
import com.example.realestatebackend.exception.BadRequestException;
import com.example.realestatebackend.exception.ResourceNotFoundException;
import com.example.realestatebackend.model.Role;
import com.example.realestatebackend.model.User;
import com.example.realestatebackend.repository.RoleRepository;
import com.example.realestatebackend.repository.UserRepository;
import com.example.realestatebackend.security.JwtService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collections;

@Service
public class AuthenticationService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    public AuthenticationService(
            UserRepository userRepository,
            RoleRepository roleRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            AuthenticationManager authenticationManager) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.authenticationManager = authenticationManager;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String normalizedUsername = request.username().trim();
        String normalizedEmail = request.email().trim().toLowerCase();

        if (userRepository.existsByUsername(normalizedUsername)) {
            throw new BadRequestException("Username is already taken");
        }
        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new BadRequestException("Email is already registered");
        }

        String requestedRole = request.role().trim().toUpperCase();
        if ("SELLER".equals(requestedRole)) {
            requestedRole = "OWNER";
        }
        if (!"BUYER".equals(requestedRole) && !"OWNER".equals(requestedRole)) {
            throw new BadRequestException("Registration role must be BUYER or OWNER");
        }

        String finalRoleName = requestedRole;
        Role role = roleRepository.findByName(finalRoleName)
                .orElseGet(() -> roleRepository.save(new Role(finalRoleName)));

        User user = new User();
        user.setUsername(normalizedUsername);
        user.setFullName(request.fullName().trim());
        user.setEmail(normalizedEmail);
        user.setPhone(request.phone() != null ? request.phone().trim() : null);
        user.setPassword(passwordEncoder.encode(request.password()));
        user.setEnabled(true);
        user.setRoles(Collections.singleton(role));

        User saved = userRepository.save(user);
        String token = jwtService.generateToken(saved.getUsername(), finalRoleName);
        return new AuthResponse(token, toProfileDto(saved));
    }

    public AuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.username().trim(), request.password()));

        User user = userRepository.findByUsername(request.username().trim())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        String role = extractPrimaryRole(user);
        String token = jwtService.generateToken(user.getUsername(), role);
        return new AuthResponse(token, toProfileDto(user));
    }

    public User getCurrentUser(String username) {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    public UserProfileDto getProfile(String username) {
        return toProfileDto(getCurrentUser(username));
    }

    @Transactional
    public UserProfileDto updateProfile(String username, UpdateProfileRequest request) {
        User user = getCurrentUser(username);
        String newEmail = request.email().trim().toLowerCase();
        if (!user.getEmail().equalsIgnoreCase(newEmail) && userRepository.existsByEmail(newEmail)) {
            throw new BadRequestException("Email is already in use by another account");
        }

        user.setFullName(request.fullName().trim());
        user.setEmail(newEmail);
        user.setPhone(request.phone() != null ? request.phone().trim() : null);

        if (request.newPassword() != null && !request.newPassword().isBlank()) {
            if (request.currentPassword() == null || !passwordEncoder.matches(request.currentPassword(), user.getPassword())) {
                throw new BadRequestException("Current password is incorrect");
            }
            if (request.newPassword().length() < 6) {
                throw new BadRequestException("New password must be at least 6 characters");
            }
            user.setPassword(passwordEncoder.encode(request.newPassword()));
        }

        return toProfileDto(userRepository.save(user));
    }

    public static UserProfileDto toProfileDto(User user) {
        return new UserProfileDto(
                user.getId(),
                user.getUsername(),
                user.getFullName(),
                user.getEmail(),
                user.getPhone(),
                extractPrimaryRole(user),
                user.isEnabled(),
                user.getCreatedAt()
        );
    }

    public static String extractPrimaryRole(User user) {
        return user.getRoles().stream()
                .map(Role::getName)
                .findFirst()
                .orElse("BUYER");
    }

    public static boolean hasRole(User user, String roleName) {
        return user.getRoles().stream()
                .anyMatch(r -> r.getName().equalsIgnoreCase(roleName));
    }
}

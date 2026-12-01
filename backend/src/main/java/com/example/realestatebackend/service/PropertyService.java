package com.example.realestatebackend.service;

import com.example.realestatebackend.dto.PropertyRequest;
import com.example.realestatebackend.dto.PropertyResponse;
import com.example.realestatebackend.exception.BadRequestException;
import com.example.realestatebackend.exception.ForbiddenException;
import com.example.realestatebackend.exception.ResourceNotFoundException;
import com.example.realestatebackend.model.*;
import com.example.realestatebackend.repository.PropertyCategoryRepository;
import com.example.realestatebackend.repository.PropertyRepository;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Service
public class PropertyService {

    private final PropertyRepository propertyRepository;
    private final PropertyCategoryRepository categoryRepository;
    private final AuthenticationService authService;
    private final FileStorageService fileStorageService;

    public PropertyService(
            PropertyRepository propertyRepository,
            PropertyCategoryRepository categoryRepository,
            AuthenticationService authService,
            FileStorageService fileStorageService) {
        this.propertyRepository = propertyRepository;
        this.categoryRepository = categoryRepository;
        this.authService = authService;
        this.fileStorageService = fileStorageService;
    }

    @Transactional
    public PropertyResponse create(PropertyRequest request, String username) {
        User owner = authService.getCurrentUser(username);
        if (!AuthenticationService.hasRole(owner, "OWNER") && !AuthenticationService.hasRole(owner, "ADMIN")) {
            throw new ForbiddenException("Only Property Owners or Admins can add properties");
        }

        Property property = new Property();
        property.setOwner(owner);
        applyRequestFields(property, request);
        // Admin-created properties are auto-approved; owner-created listings start as PENDING for admin approval
        property.setStatus(AuthenticationService.hasRole(owner, "ADMIN") ? PropertyStatus.APPROVED : PropertyStatus.PENDING);

        if (request.imageUrls() != null) {
            int order = 0;
            for (String url : request.imageUrls()) {
                if (url != null && !url.isBlank()) {
                    property.getImages().add(new PropertyImage(property, url.trim(), order++));
                }
            }
        }

        return toResponse(propertyRepository.save(property));
    }

    @Transactional
    public PropertyResponse update(Long id, PropertyRequest request, String username) {
        Property existing = findEntity(id);
        User currentUser = authService.getCurrentUser(username);
        verifyOwnershipOrAdmin(existing, currentUser);

        applyRequestFields(existing, request);

        if (request.imageUrls() != null) {
            existing.getImages().clear();
            int order = 0;
            for (String url : request.imageUrls()) {
                if (url != null && !url.isBlank()) {
                    existing.getImages().add(new PropertyImage(existing, url.trim(), order++));
                }
            }
        }

        return toResponse(propertyRepository.save(existing));
    }

    @Transactional
    public PropertyResponse addUploadedImages(Long id, List<MultipartFile> files, String username) {
        Property existing = findEntity(id);
        User currentUser = authService.getCurrentUser(username);
        verifyOwnershipOrAdmin(existing, currentUser);

        int nextOrder = existing.getImages().size();
        for (MultipartFile file : files) {
            if (file != null && !file.isEmpty()) {
                String url = fileStorageService.storeImage(file);
                existing.getImages().add(new PropertyImage(existing, url, nextOrder++));
            }
        }
        return toResponse(propertyRepository.save(existing));
    }

    @Transactional
    public PropertyResponse toggleAvailability(Long id, boolean available, String username) {
        Property existing = findEntity(id);
        User currentUser = authService.getCurrentUser(username);
        verifyOwnershipOrAdmin(existing, currentUser);
        existing.setAvailable(available);
        return toResponse(propertyRepository.save(existing));
    }

    @Transactional
    public void delete(Long id, String username) {
        Property existing = findEntity(id);
        User currentUser = authService.getCurrentUser(username);
        verifyOwnershipOrAdmin(existing, currentUser);
        propertyRepository.delete(existing);
    }

    @Transactional(readOnly = true)
    public PropertyResponse getById(Long id, String usernameOrNull) {
        Property property = findEntity(id);
        if (property.getStatus() != PropertyStatus.APPROVED) {
            if (usernameOrNull == null) {
                throw new ResourceNotFoundException("Property not found");
            }
            User viewer = authService.getCurrentUser(usernameOrNull);
            boolean isOwner = property.getOwner().getId().equals(viewer.getId());
            boolean isAdmin = AuthenticationService.hasRole(viewer, "ADMIN");
            if (!isOwner && !isAdmin) {
                throw new ResourceNotFoundException("Property not found");
            }
        }
        return toResponse(property);
    }

    @Transactional(readOnly = true)
    public List<PropertyResponse> listPublicAvailable() {
        return propertyRepository.findByStatusAndAvailableTrueOrderByCreatedAtDesc(PropertyStatus.APPROVED)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<PropertyResponse> listFeatured() {
        List<Property> featured = propertyRepository
                .findTop6ByStatusAndAvailableTrueAndFeaturedTrueOrderByCreatedAtDesc(PropertyStatus.APPROVED);
        if (featured.isEmpty()) {
            featured = propertyRepository.findTop6ByStatusAndAvailableTrueOrderByCreatedAtDesc(PropertyStatus.APPROVED);
        }
        return featured.stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<PropertyResponse> listRecent() {
        return propertyRepository.findTop6ByStatusAndAvailableTrueOrderByCreatedAtDesc(PropertyStatus.APPROVED)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<PropertyResponse> listMyProperties(String username) {
        User owner = authService.getCurrentUser(username);
        return propertyRepository.findByOwnerIdOrderByCreatedAtDesc(owner.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<PropertyResponse> search(
            String location,
            String type,
            Long categoryId,
            String transaction,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            Integer bedrooms,
            String sort) {

        Specification<Property> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(cb.equal(root.get("status"), PropertyStatus.APPROVED));
            predicates.add(cb.isTrue(root.get("available")));

            if (location != null && !location.isBlank()) {
                String pattern = "%" + location.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("city")), pattern),
                        cb.like(cb.lower(root.get("state")), pattern),
                        cb.like(cb.lower(root.get("address")), pattern),
                        cb.like(cb.lower(root.get("title")), pattern),
                        cb.like(cb.lower(root.get("pinCode")), pattern)
                ));
            }

            if (type != null && !type.isBlank()) {
                try {
                    PropertyType pt = PropertyType.valueOf(type.trim().toUpperCase());
                    predicates.add(cb.equal(root.get("propertyType"), pt));
                } catch (IllegalArgumentException ex) {
                    throw new BadRequestException("Invalid property type: " + type);
                }
            }

            if (categoryId != null) {
                predicates.add(cb.equal(root.get("category").get("id"), categoryId));
            }

            if (transaction != null && !transaction.isBlank()) {
                try {
                    TransactionType tt = TransactionType.valueOf(transaction.trim().toUpperCase());
                    predicates.add(cb.equal(root.get("transactionType"), tt));
                } catch (IllegalArgumentException ex) {
                    throw new BadRequestException("Invalid transaction type: " + transaction);
                }
            }

            if (minPrice != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("price"), minPrice));
            }
            if (maxPrice != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("price"), maxPrice));
            }
            if (bedrooms != null && bedrooms > 0) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("bedrooms"), bedrooms));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };

        Sort sorting = switch (sort != null ? sort : "newest") {
            case "priceAsc" -> Sort.by(Sort.Direction.ASC, "price");
            case "priceDesc" -> Sort.by(Sort.Direction.DESC, "price");
            default -> Sort.by(Sort.Direction.DESC, "createdAt");
        };

        return propertyRepository.findAll(spec, sorting).stream()
                .map(this::toResponse)
                .toList();
    }

    public Property findEntity(Long id) {
        return propertyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Property not found with id: " + id));
    }

    private void applyRequestFields(Property property, PropertyRequest request) {
        property.setTitle(request.title().trim());
        property.setDescription(request.description() != null ? request.description().trim() : "");
        property.setPropertyType(request.propertyType());
        property.setTransactionType(request.transactionType());
        property.setPrice(request.price());
        property.setAddress(request.address().trim());
        property.setCity(request.city().trim());
        property.setState(request.state().trim());
        property.setPinCode(request.pinCode().trim());
        property.setBedrooms(request.bedrooms() != null ? request.bedrooms() : 0);
        property.setBathrooms(request.bathrooms() != null ? request.bathrooms() : 0);
        property.setAreaSqft(request.areaSqft() != null ? request.areaSqft() : 0.0);
        property.setAmenities(request.amenities() != null ? request.amenities().trim() : "");
        property.setLatitude(request.latitude());
        property.setLongitude(request.longitude());
        if (request.available() != null) {
            property.setAvailable(request.available());
        }
        if (request.featured() != null) {
            property.setFeatured(request.featured());
        }

        if (request.categoryId() != null) {
            PropertyCategory category = categoryRepository.findById(request.categoryId())
                    .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
            property.setCategory(category);
        } else {
            categoryRepository.findByNameIgnoreCase(request.propertyType().getDisplayName())
                    .ifPresent(property::setCategory);
        }
    }

    private void verifyOwnershipOrAdmin(Property property, User user) {
        boolean isOwner = property.getOwner().getId().equals(user.getId());
        boolean isAdmin = AuthenticationService.hasRole(user, "ADMIN");
        if (!isOwner && !isAdmin) {
            throw new ForbiddenException("You do not have permission to modify this property");
        }
    }

    public PropertyResponse toResponse(Property p) {
        List<PropertyResponse.PropertyImageDto> imageDtos = p.getImages().stream()
                .map(img -> new PropertyResponse.PropertyImageDto(img.getId(), img.getImageUrl(), img.getSortOrder()))
                .toList();

        return new PropertyResponse(
                p.getId(),
                p.getOwner().getId(),
                p.getOwner().getFullName(),
                p.getOwner().getEmail(),
                p.getOwner().getPhone(),
                p.getCategory() != null ? p.getCategory().getId() : null,
                p.getCategory() != null ? p.getCategory().getName() : p.getPropertyType().getDisplayName(),
                p.getTitle(),
                p.getDescription(),
                p.getPropertyType(),
                p.getPropertyType().getDisplayName(),
                p.getTransactionType(),
                p.getPrice(),
                p.getAddress(),
                p.getCity(),
                p.getState(),
                p.getPinCode(),
                p.getBedrooms(),
                p.getBathrooms(),
                p.getAreaSqft(),
                p.getAmenities(),
                p.getLatitude(),
                p.getLongitude(),
                p.isAvailable(),
                p.isFeatured(),
                p.getStatus(),
                p.getCreatedAt(),
                imageDtos
        );
    }
}

package com.example.realestatebackend.repository;

import com.example.realestatebackend.model.Enquiry;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface EnquiryRepository extends JpaRepository<Enquiry, Long> {
    List<Enquiry> findByBuyerIdOrderByCreatedAtDesc(Long buyerId);
    List<Enquiry> findByPropertyOwnerIdOrderByCreatedAtDesc(Long ownerId);
    List<Enquiry> findAllByOrderByCreatedAtDesc();
}

package com.example.realestatebackend.repository;

import com.example.realestatebackend.model.Appointment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {
    List<Appointment> findByBuyerIdOrderByCreatedAtDesc(Long buyerId);
    List<Appointment> findByPropertyOwnerIdOrderByCreatedAtDesc(Long ownerId);
    List<Appointment> findAllByOrderByCreatedAtDesc();
}

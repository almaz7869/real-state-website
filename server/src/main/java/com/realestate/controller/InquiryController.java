package com.realestate.controller;

import com.realestate.dto.InquiryDTO;
import com.realestate.exception.ResourceNotFoundException;
import com.realestate.model.Inquiry;
import com.realestate.model.Property;
import com.realestate.model.User;
import com.realestate.repository.InquiryRepository;
import com.realestate.repository.PropertyRepository;
import com.realestate.repository.UserRepository;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/inquiries")
@RequiredArgsConstructor
public class InquiryController {

    private final InquiryRepository inquiryRepository;
    private final PropertyRepository propertyRepository;
    private final UserRepository userRepository;

    // Public: any visitor can submit an inquiry / schedule a visit
    @PostMapping
    public ResponseEntity<Inquiry> submit(@Valid @RequestBody InquiryDTO dto) {
        Property property = propertyRepository.findById(dto.getPropertyId())
                .orElseThrow(() -> new ResourceNotFoundException("Property not found with id: " + dto.getPropertyId()));

        Inquiry inquiry = Inquiry.builder()
                .name(dto.getName())
                .email(dto.getEmail())
                .phone(dto.getPhone())
                .preferredVisitDate(dto.getPreferredVisitDate())
                .message(dto.getMessage())
                .property(property)
                .build();

        return ResponseEntity.status(HttpStatus.CREATED).body(inquiryRepository.save(inquiry));
    }

    // Agent/Admin: view inquiries for a specific property they own
    @GetMapping("/property/{propertyId}")
    public ResponseEntity<List<Inquiry>> byProperty(@PathVariable Long propertyId, Authentication authentication) {
        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new ResourceNotFoundException("Property not found with id: " + propertyId));

        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("Authenticated user not found"));

        boolean isAdmin = authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));

        if (!isAdmin && !property.getAgent().getId().equals(user.getId())) {
            throw new AccessDeniedException("You are not authorized to view these inquiries");
        }

        return ResponseEntity.ok(inquiryRepository.findByPropertyId(propertyId));
    }

    // Agent/Admin: view all inquiries across the agent's own listings
    @GetMapping("/my-listings")
    public ResponseEntity<List<Inquiry>> myListingsInquiries(Authentication authentication) {
        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("Authenticated user not found"));

        return ResponseEntity.ok(inquiryRepository.findByPropertyAgentId(user.getId()));
    }
}

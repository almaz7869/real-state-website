package com.realestate.controller;

import com.realestate.dto.PropertyDTO;
import com.realestate.dto.PropertySearchCriteria;
import com.realestate.model.Property;
import com.realestate.model.User;
import com.realestate.repository.UserRepository;
import com.realestate.service.FileStorageService;
import com.realestate.service.PropertyService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/properties")
@RequiredArgsConstructor
public class PropertyController {

    private final PropertyService propertyService;
    private final UserRepository userRepository;
    private final FileStorageService fileStorageService;

    // Public: browse/search properties with filters + pagination
    // e.g. GET /api/properties/search?location=California&minPrice=100000&maxPrice=400000&bedrooms=3&page=0&size=12
    @GetMapping("/search")
    public ResponseEntity<Page<Property>> search(PropertySearchCriteria criteria, Pageable pageable) {
        return ResponseEntity.ok(propertyService.search(criteria, pageable));
    }

    // Public: property details page
    @GetMapping("/{id}")
    public ResponseEntity<Property> getById(@PathVariable Long id) {
        return ResponseEntity.ok(propertyService.getById(id));
    }

    // Agent/Admin: create a new listing
    @PostMapping
    public ResponseEntity<Property> create(@Valid @RequestBody PropertyDTO dto, Authentication authentication) {
        User agent = currentUser(authentication);
        Property created = propertyService.create(dto, agent.getId());
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    // Agent (owner) or Admin: update a listing
    @PutMapping("/{id}")
    public ResponseEntity<Property> update(@PathVariable Long id, @Valid @RequestBody PropertyDTO dto,
                                            Authentication authentication) {
        User user = currentUser(authentication);
        boolean isAdmin = hasRole(authentication, "ADMIN");
        Property updated = propertyService.update(id, dto, user.getId(), isAdmin);
        return ResponseEntity.ok(updated);
    }

    // Agent (owner) or Admin: delete a listing
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id, Authentication authentication) {
        User user = currentUser(authentication);
        boolean isAdmin = hasRole(authentication, "ADMIN");
        propertyService.delete(id, user.getId(), isAdmin);
        return ResponseEntity.noContent().build();
    }

    // Agent (owner) or Admin: upload a property image
    @PostMapping("/{id}/images")
    public ResponseEntity<Property> uploadImage(@PathVariable Long id,
                                                 @RequestParam("file") MultipartFile file,
                                                 Authentication authentication) {
        User user = currentUser(authentication);
        boolean isAdmin = hasRole(authentication, "ADMIN");
        String url = fileStorageService.store(file);
        Property updated = propertyService.addImage(id, url, user.getId(), isAdmin);
        return ResponseEntity.ok(updated);
    }

    private User currentUser(Authentication authentication) {
        return userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("Authenticated user not found"));
    }

    private boolean hasRole(Authentication authentication, String role) {
        return authentication.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .anyMatch(a -> a.equals("ROLE_" + role));
    }
}

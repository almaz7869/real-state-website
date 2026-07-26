package com.realestate.controller;

import com.realestate.exception.ResourceNotFoundException;
import com.realestate.model.Favorite;
import com.realestate.model.Property;
import com.realestate.model.User;
import com.realestate.repository.FavoriteRepository;
import com.realestate.repository.PropertyRepository;
import com.realestate.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/favorites")
@RequiredArgsConstructor
public class FavoriteController {

    private final FavoriteRepository favoriteRepository;
    private final PropertyRepository propertyRepository;
    private final UserRepository userRepository;

    @GetMapping
    public ResponseEntity<List<Favorite>> myFavorites(Authentication authentication) {
        User user = currentUser(authentication);
        return ResponseEntity.ok(favoriteRepository.findByUser(user));
    }

    @PostMapping
    public ResponseEntity<Favorite> add(@RequestBody Map<String, Long> body, Authentication authentication) {
        User user = currentUser(authentication);
        Long propertyId = body.get("propertyId");

        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new ResourceNotFoundException("Property not found with id: " + propertyId));

        if (favoriteRepository.existsByUserAndProperty(user, property)) {
            return ResponseEntity.status(HttpStatus.CONFLICT).build();
        }

        Favorite favorite = Favorite.builder().user(user).property(property).build();
        return ResponseEntity.status(HttpStatus.CREATED).body(favoriteRepository.save(favorite));
    }

    @DeleteMapping("/{propertyId}")
    public ResponseEntity<Void> remove(@PathVariable Long propertyId, Authentication authentication) {
        User user = currentUser(authentication);
        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new ResourceNotFoundException("Property not found with id: " + propertyId));

        favoriteRepository.deleteByUserAndProperty(user, property);
        return ResponseEntity.noContent().build();
    }

    private User currentUser(Authentication authentication) {
        return userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("Authenticated user not found"));
    }
}

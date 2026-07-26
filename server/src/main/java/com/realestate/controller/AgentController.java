package com.realestate.controller;

import com.realestate.model.Property;
import com.realestate.model.User;
import com.realestate.repository.UserRepository;
import com.realestate.service.PropertyService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/agent")
@RequiredArgsConstructor
public class AgentController {

    private final PropertyService propertyService;
    private final UserRepository userRepository;

    // Agent dashboard: list properties the logged-in agent owns
    @GetMapping("/my-properties")
    public ResponseEntity<List<Property>> myProperties(Authentication authentication) {
        User agent = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("Authenticated user not found"));

        return ResponseEntity.ok(propertyService.getByAgent(agent.getId()));
    }
}

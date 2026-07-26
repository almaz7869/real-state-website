package com.realestate.service;

import com.realestate.dto.PropertyDTO;
import com.realestate.dto.PropertySearchCriteria;
import com.realestate.exception.ResourceNotFoundException;
import com.realestate.model.Property;
import com.realestate.model.User;
import com.realestate.repository.PropertyRepository;
import com.realestate.repository.UserRepository;
import jakarta.persistence.criteria.Predicate;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PropertyService {

    private final PropertyRepository propertyRepository;
    private final UserRepository userRepository;

    public Page<Property> search(PropertySearchCriteria criteria, Pageable pageable) {
        Specification<Property> spec = buildSpecification(criteria);
        return propertyRepository.findAll(spec, pageable);
    }

    public Property getById(Long id) {
        return propertyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Property not found with id: " + id));
    }

    public Property create(PropertyDTO dto, Long agentId) {
        User agent = userRepository.findById(agentId)
                .orElseThrow(() -> new ResourceNotFoundException("Agent not found with id: " + agentId));

        Property property = Property.builder()
                .title(dto.getTitle())
                .description(dto.getDescription())
                .price(dto.getPrice())
                .location(dto.getLocation())
                .propertyType(dto.getPropertyType())
                .bedrooms(dto.getBedrooms())
                .bathrooms(dto.getBathrooms())
                .area(dto.getArea())
                .furnished(dto.isFurnished())
                .readyToMove(dto.isReadyToMove())
                .latitude(dto.getLatitude())
                .longitude(dto.getLongitude())
                .imageUrls(dto.getImageUrls() != null ? dto.getImageUrls() : new ArrayList<>())
                .agent(agent)
                .build();

        return propertyRepository.save(property);
    }

    public Property update(Long id, PropertyDTO dto, Long requesterId, boolean isAdmin) {
        Property property = getById(id);

        if (!isAdmin && !property.getAgent().getId().equals(requesterId)) {
            throw new org.springframework.security.access.AccessDeniedException(
                    "You are not authorized to update this property");
        }

        property.setTitle(dto.getTitle());
        property.setDescription(dto.getDescription());
        property.setPrice(dto.getPrice());
        property.setLocation(dto.getLocation());
        property.setPropertyType(dto.getPropertyType());
        property.setBedrooms(dto.getBedrooms());
        property.setBathrooms(dto.getBathrooms());
        property.setArea(dto.getArea());
        property.setFurnished(dto.isFurnished());
        property.setReadyToMove(dto.isReadyToMove());
        property.setLatitude(dto.getLatitude());
        property.setLongitude(dto.getLongitude());
        if (dto.getImageUrls() != null) {
            property.setImageUrls(dto.getImageUrls());
        }

        return propertyRepository.save(property);
    }

    public void delete(Long id, Long requesterId, boolean isAdmin) {
        Property property = getById(id);

        if (!isAdmin && !property.getAgent().getId().equals(requesterId)) {
            throw new org.springframework.security.access.AccessDeniedException(
                    "You are not authorized to delete this property");
        }

        propertyRepository.delete(property);
    }

    public Property addImage(Long propertyId, String imageUrl, Long requesterId, boolean isAdmin) {
        Property property = getById(propertyId);

        if (!isAdmin && !property.getAgent().getId().equals(requesterId)) {
            throw new org.springframework.security.access.AccessDeniedException(
                    "You are not authorized to modify this property");
        }

        property.getImageUrls().add(imageUrl);
        return propertyRepository.save(property);
    }

    public List<Property> getByAgent(Long agentId) {
        return propertyRepository.findByAgentId(agentId);
    }

    private Specification<Property> buildSpecification(PropertySearchCriteria c) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (c.getLocation() != null && !c.getLocation().isBlank()) {
                predicates.add(cb.like(cb.lower(root.get("location")), "%" + c.getLocation().toLowerCase() + "%"));
            }
            if (c.getMinPrice() != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("price"), c.getMinPrice()));
            }
            if (c.getMaxPrice() != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("price"), c.getMaxPrice()));
            }
            if (c.getPropertyType() != null) {
                predicates.add(cb.equal(root.get("propertyType"), c.getPropertyType()));
            }
            if (c.getBedrooms() != null) {
                predicates.add(cb.equal(root.get("bedrooms"), c.getBedrooms()));
            }
            if (c.getBathrooms() != null) {
                predicates.add(cb.equal(root.get("bathrooms"), c.getBathrooms()));
            }
            if (c.getFurnished() != null) {
                predicates.add(cb.equal(root.get("furnished"), c.getFurnished()));
            }
            if (c.getReadyToMove() != null) {
                predicates.add(cb.equal(root.get("readyToMove"), c.getReadyToMove()));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}

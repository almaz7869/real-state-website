package com.realestate.dto;

import com.realestate.model.PropertyType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

@Data
public class PropertyDTO {

    private Long id;

    @NotBlank
    private String title;

    private String description;

    @NotNull @Positive
    private BigDecimal price;

    @NotBlank
    private String location;

    private PropertyType propertyType;

    private int bedrooms;
    private int bathrooms;
    private String area;
    private boolean furnished;
    private boolean readyToMove;
    private Double latitude;
    private Double longitude;
    private List<String> imageUrls;

    private Long agentId;
    private String agentName;
}

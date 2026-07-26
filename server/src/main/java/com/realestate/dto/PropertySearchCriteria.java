package com.realestate.dto;

import com.realestate.model.PropertyType;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class PropertySearchCriteria {
    private String location;
    private BigDecimal minPrice;
    private BigDecimal maxPrice;
    private PropertyType propertyType;
    private Integer bedrooms;
    private Integer bathrooms;
    private Boolean furnished;
    private Boolean readyToMove;
}

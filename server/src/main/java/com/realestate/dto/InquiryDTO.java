package com.realestate.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;

@Data
public class InquiryDTO {
    private Long id;

    @NotBlank
    private String name;

    @NotBlank @Email
    private String email;

    private String phone;

    private LocalDate preferredVisitDate;

    private String message;

    @NotNull
    private Long propertyId;
}

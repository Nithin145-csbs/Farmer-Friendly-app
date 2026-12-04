package com.farmerapp.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class ProductDtos {

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ProductRequest {
        @NotBlank
        private String name;
        private String category;

        @NotNull @Positive
        private BigDecimal price;

        @NotNull @Positive
        private Double quantity;

        private String unit;
        private String description;
        private String imageUrl;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ProductResponse {
        private Long id;
        private Long farmerId;
        private String farmerName;
        private String name;
        private String category;
        private BigDecimal price;
        private Double quantity;
        private String unit;
        private String description;
        private String imageUrl;
        private boolean available;
        private LocalDateTime createdAt;
    }
}

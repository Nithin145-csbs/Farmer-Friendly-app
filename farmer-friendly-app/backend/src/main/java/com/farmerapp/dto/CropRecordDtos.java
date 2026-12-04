package com.farmerapp.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

public class CropRecordDtos {

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CropRecordRequest {
        @NotBlank
        private String cropName;
        private Double areaInAcres;
        private LocalDate sowingDate;
        private LocalDate expectedHarvestDate;
        private String status;
        private String notes;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class CropRecordResponse {
        private Long id;
        private String cropName;
        private Double areaInAcres;
        private LocalDate sowingDate;
        private LocalDate expectedHarvestDate;
        private String status;
        private String notes;
    }
}

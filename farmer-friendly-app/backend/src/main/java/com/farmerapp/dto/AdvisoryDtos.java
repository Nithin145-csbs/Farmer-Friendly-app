package com.farmerapp.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

public class AdvisoryDtos {

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AdvisoryRequest {
        @NotBlank
        private String title;

        @NotBlank
        private String content;

        private String category;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class AdvisoryResponse {
        private Long id;
        private String title;
        private String content;
        private String category;
        private String postedBy;
        private LocalDateTime createdAt;
    }
}

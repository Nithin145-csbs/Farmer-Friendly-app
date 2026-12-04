package com.farmerapp.dto;

import com.farmerapp.model.OrderStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class OrderDtos {

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class OrderRequest {
        @NotNull
        private Long productId;

        @NotNull @Positive
        private Double quantity;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class OrderStatusUpdateRequest {
        @NotNull
        private OrderStatus status;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class OrderResponse {
        private Long id;
        private Long buyerId;
        private String buyerName;
        private Long productId;
        private String productName;
        private Long farmerId;
        private String farmerName;
        private Double quantity;
        private BigDecimal totalPrice;
        private OrderStatus status;
        private LocalDateTime orderDate;
    }
}

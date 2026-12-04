package com.farmerapp.controller;

import com.farmerapp.dto.OrderDtos.*;
import com.farmerapp.model.User;
import com.farmerapp.service.CurrentUserProvider;
import com.farmerapp.service.OrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;
    private final CurrentUserProvider currentUserProvider;

    @PostMapping
    public ResponseEntity<OrderResponse> place(Authentication auth, @Valid @RequestBody OrderRequest request) {
        User buyer = currentUserProvider.get(auth);
        return ResponseEntity.ok(orderService.placeOrder(buyer, request));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<OrderResponse> updateStatus(Authentication auth, @PathVariable Long id,
                                                        @Valid @RequestBody OrderStatusUpdateRequest request) {
        User farmer = currentUserProvider.get(auth);
        return ResponseEntity.ok(orderService.updateStatus(farmer, id, request.getStatus()));
    }

    @GetMapping("/as-buyer")
    public ResponseEntity<List<OrderResponse>> asBuyer(Authentication auth) {
        User buyer = currentUserProvider.get(auth);
        return ResponseEntity.ok(orderService.myOrdersAsBuyer(buyer));
    }

    @GetMapping("/as-farmer")
    public ResponseEntity<List<OrderResponse>> asFarmer(Authentication auth) {
        User farmer = currentUserProvider.get(auth);
        return ResponseEntity.ok(orderService.myOrdersAsFarmer(farmer));
    }
}

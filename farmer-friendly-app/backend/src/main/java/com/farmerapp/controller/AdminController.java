package com.farmerapp.controller;

import com.farmerapp.dto.OrderDtos.OrderResponse;
import com.farmerapp.dto.ProductDtos.ProductResponse;
import com.farmerapp.model.User;
import com.farmerapp.service.AdminService;
import com.farmerapp.service.OrderService;
import com.farmerapp.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;
    private final ProductService productService;
    private final OrderService orderService;

    @GetMapping("/users")
    public ResponseEntity<List<User>> users() {
        return ResponseEntity.ok(adminService.allUsers());
    }

    @PatchMapping("/users/{id}/activate")
    public ResponseEntity<User> activate(@PathVariable Long id) {
        return ResponseEntity.ok(adminService.setUserActive(id, true));
    }

    @PatchMapping("/users/{id}/deactivate")
    public ResponseEntity<User> deactivate(@PathVariable Long id) {
        return ResponseEntity.ok(adminService.setUserActive(id, false));
    }

    @GetMapping("/products")
    public ResponseEntity<List<ProductResponse>> products() {
        return ResponseEntity.ok(productService.all());
    }

    @GetMapping("/orders")
    public ResponseEntity<List<OrderResponse>> orders() {
        return ResponseEntity.ok(orderService.all());
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> stats() {
        return ResponseEntity.ok(adminService.stats());
    }
}

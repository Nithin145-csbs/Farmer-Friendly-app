package com.farmerapp.controller;

import com.farmerapp.dto.ProductDtos.*;
import com.farmerapp.model.User;
import com.farmerapp.service.CurrentUserProvider;
import com.farmerapp.service.ProductService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;
    private final CurrentUserProvider currentUserProvider;

    // Public browse endpoints (no auth required)
    @GetMapping("/browse")
    public ResponseEntity<List<ProductResponse>> browse(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String search) {
        if (search != null && !search.isBlank()) {
            return ResponseEntity.ok(productService.search(search));
        }
        if (category != null && !category.isBlank()) {
            return ResponseEntity.ok(productService.browseByCategory(category));
        }
        return ResponseEntity.ok(productService.browseAll());
    }

    // Farmer: manage own products
    @PostMapping
    public ResponseEntity<ProductResponse> create(Authentication auth, @Valid @RequestBody ProductRequest request) {
        User farmer = currentUserProvider.get(auth);
        return ResponseEntity.ok(productService.create(farmer, request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ProductResponse> update(Authentication auth, @PathVariable Long id,
                                                   @Valid @RequestBody ProductRequest request) {
        User farmer = currentUserProvider.get(auth);
        return ResponseEntity.ok(productService.update(farmer, id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(Authentication auth, @PathVariable Long id) {
        User farmer = currentUserProvider.get(auth);
        productService.delete(farmer, id);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{id}/toggle-availability")
    public ResponseEntity<ProductResponse> toggle(Authentication auth, @PathVariable Long id) {
        User farmer = currentUserProvider.get(auth);
        return ResponseEntity.ok(productService.toggleAvailability(farmer, id));
    }

    @GetMapping("/mine")
    public ResponseEntity<List<ProductResponse>> mine(Authentication auth) {
        User farmer = currentUserProvider.get(auth);
        return ResponseEntity.ok(productService.myProducts(farmer));
    }
}

package com.farmerapp.controller;

import com.farmerapp.dto.AdvisoryDtos.*;
import com.farmerapp.model.User;
import com.farmerapp.service.AdvisoryService;
import com.farmerapp.service.CurrentUserProvider;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/advisories")
@RequiredArgsConstructor
public class AdvisoryController {

    private final AdvisoryService advisoryService;
    private final CurrentUserProvider currentUserProvider;

    // Public: anyone (even logged out) can read farming advisories
    @GetMapping("/public")
    public ResponseEntity<List<AdvisoryResponse>> publicList(@RequestParam(required = false) String category) {
        if (category != null && !category.isBlank()) {
            return ResponseEntity.ok(advisoryService.byCategory(category));
        }
        return ResponseEntity.ok(advisoryService.all());
    }

    // Admin only: post a new advisory
    @PostMapping
    public ResponseEntity<AdvisoryResponse> create(Authentication auth, @Valid @RequestBody AdvisoryRequest request) {
        User admin = currentUserProvider.get(auth);
        return ResponseEntity.ok(advisoryService.create(admin, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(Authentication auth, @PathVariable Long id) {
        User admin = currentUserProvider.get(auth);
        if (admin.getRole() != com.farmerapp.model.Role.ADMIN) {
            throw new com.farmerapp.exception.BadRequestException("Only admins can delete advisories");
        }
        advisoryService.delete(id);
        return ResponseEntity.noContent().build();
    }
}

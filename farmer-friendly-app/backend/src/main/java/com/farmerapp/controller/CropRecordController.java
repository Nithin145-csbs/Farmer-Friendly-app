package com.farmerapp.controller;

import com.farmerapp.dto.CropRecordDtos.*;
import com.farmerapp.model.User;
import com.farmerapp.service.CropRecordService;
import com.farmerapp.service.CurrentUserProvider;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/crop-records")
@RequiredArgsConstructor
public class CropRecordController {

    private final CropRecordService cropRecordService;
    private final CurrentUserProvider currentUserProvider;

    @GetMapping
    public ResponseEntity<List<CropRecordResponse>> mine(Authentication auth) {
        User farmer = currentUserProvider.get(auth);
        return ResponseEntity.ok(cropRecordService.myRecords(farmer));
    }

    @PostMapping
    public ResponseEntity<CropRecordResponse> create(Authentication auth, @Valid @RequestBody CropRecordRequest request) {
        User farmer = currentUserProvider.get(auth);
        return ResponseEntity.ok(cropRecordService.create(farmer, request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<CropRecordResponse> update(Authentication auth, @PathVariable Long id,
                                                       @Valid @RequestBody CropRecordRequest request) {
        User farmer = currentUserProvider.get(auth);
        return ResponseEntity.ok(cropRecordService.update(farmer, id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(Authentication auth, @PathVariable Long id) {
        User farmer = currentUserProvider.get(auth);
        cropRecordService.delete(farmer, id);
        return ResponseEntity.noContent().build();
    }
}

package com.farmerapp.service;

import com.farmerapp.dto.AdvisoryDtos.*;
import com.farmerapp.exception.BadRequestException;
import com.farmerapp.exception.ResourceNotFoundException;
import com.farmerapp.model.Advisory;
import com.farmerapp.model.Role;
import com.farmerapp.model.User;
import com.farmerapp.repository.AdvisoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AdvisoryService {

    private final AdvisoryRepository advisoryRepository;

    public AdvisoryResponse create(User admin, AdvisoryRequest request) {
        if (admin.getRole() != Role.ADMIN) {
            throw new BadRequestException("Only admins can post advisories");
        }
        Advisory advisory = Advisory.builder()
                .title(request.getTitle())
                .content(request.getContent())
                .category(request.getCategory() != null ? request.getCategory() : "GENERAL")
                .postedBy(admin)
                .build();
        return toResponse(advisoryRepository.save(advisory));
    }

    public void delete(Long id) {
        if (!advisoryRepository.existsById(id)) {
            throw new ResourceNotFoundException("Advisory not found");
        }
        advisoryRepository.deleteById(id);
    }

    public List<AdvisoryResponse> all() {
        return advisoryRepository.findAllByOrderByCreatedAtDesc().stream().map(this::toResponse).toList();
    }

    public List<AdvisoryResponse> byCategory(String category) {
        return advisoryRepository.findByCategoryIgnoreCaseOrderByCreatedAtDesc(category)
                .stream().map(this::toResponse).toList();
    }

    private AdvisoryResponse toResponse(Advisory a) {
        return AdvisoryResponse.builder()
                .id(a.getId())
                .title(a.getTitle())
                .content(a.getContent())
                .category(a.getCategory())
                .postedBy(a.getPostedBy() != null ? a.getPostedBy().getFullName() : "Admin")
                .createdAt(a.getCreatedAt())
                .build();
    }
}

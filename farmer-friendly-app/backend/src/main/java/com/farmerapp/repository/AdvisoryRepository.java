package com.farmerapp.repository;

import com.farmerapp.model.Advisory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AdvisoryRepository extends JpaRepository<Advisory, Long> {
    List<Advisory> findAllByOrderByCreatedAtDesc();
    List<Advisory> findByCategoryIgnoreCaseOrderByCreatedAtDesc(String category);
}

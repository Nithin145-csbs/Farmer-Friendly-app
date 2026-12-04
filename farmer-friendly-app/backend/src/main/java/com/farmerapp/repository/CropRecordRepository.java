package com.farmerapp.repository;

import com.farmerapp.model.CropRecord;
import com.farmerapp.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CropRecordRepository extends JpaRepository<CropRecord, Long> {
    List<CropRecord> findByFarmer(User farmer);
}

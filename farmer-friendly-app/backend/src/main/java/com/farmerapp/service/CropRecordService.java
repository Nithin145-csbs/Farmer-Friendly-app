package com.farmerapp.service;

import com.farmerapp.dto.CropRecordDtos.*;
import com.farmerapp.exception.BadRequestException;
import com.farmerapp.exception.ResourceNotFoundException;
import com.farmerapp.model.CropRecord;
import com.farmerapp.model.User;
import com.farmerapp.repository.CropRecordRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CropRecordService {

    private final CropRecordRepository cropRecordRepository;

    public CropRecordResponse create(User farmer, CropRecordRequest request) {
        CropRecord record = CropRecord.builder()
                .farmer(farmer)
                .cropName(request.getCropName())
                .areaInAcres(request.getAreaInAcres())
                .sowingDate(request.getSowingDate())
                .expectedHarvestDate(request.getExpectedHarvestDate())
                .status(request.getStatus() != null ? request.getStatus() : "GROWING")
                .notes(request.getNotes())
                .build();
        return toResponse(cropRecordRepository.save(record));
    }

    public CropRecordResponse update(User farmer, Long id, CropRecordRequest request) {
        CropRecord record = getOwned(farmer, id);
        record.setCropName(request.getCropName());
        record.setAreaInAcres(request.getAreaInAcres());
        record.setSowingDate(request.getSowingDate());
        record.setExpectedHarvestDate(request.getExpectedHarvestDate());
        if (request.getStatus() != null) record.setStatus(request.getStatus());
        record.setNotes(request.getNotes());
        return toResponse(cropRecordRepository.save(record));
    }

    public void delete(User farmer, Long id) {
        CropRecord record = getOwned(farmer, id);
        cropRecordRepository.delete(record);
    }

    public List<CropRecordResponse> myRecords(User farmer) {
        return cropRecordRepository.findByFarmer(farmer).stream().map(this::toResponse).toList();
    }

    private CropRecord getOwned(User farmer, Long id) {
        CropRecord record = cropRecordRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Crop record not found"));
        if (!record.getFarmer().getId().equals(farmer.getId())) {
            throw new BadRequestException("You do not own this crop record");
        }
        return record;
    }

    private CropRecordResponse toResponse(CropRecord r) {
        return CropRecordResponse.builder()
                .id(r.getId())
                .cropName(r.getCropName())
                .areaInAcres(r.getAreaInAcres())
                .sowingDate(r.getSowingDate())
                .expectedHarvestDate(r.getExpectedHarvestDate())
                .status(r.getStatus())
                .notes(r.getNotes())
                .build();
    }
}

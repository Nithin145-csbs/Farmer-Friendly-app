package com.farmerapp.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Entity
@Table(name = "crop_records")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CropRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "farmer_id", nullable = false)
    private User farmer;

    @Column(nullable = false)
    private String cropName;

    private Double areaInAcres;

    private LocalDate sowingDate;

    private LocalDate expectedHarvestDate;

    @Builder.Default
    private String status = "GROWING"; // GROWING, HARVESTED, FAILED

    @Column(length = 1000)
    private String notes;
}

package com.farmerapp.repository;

import com.farmerapp.model.Product;
import com.farmerapp.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProductRepository extends JpaRepository<Product, Long> {
    List<Product> findByFarmer(User farmer);
    List<Product> findByAvailableTrue();
    List<Product> findByCategoryIgnoreCaseAndAvailableTrue(String category);
    List<Product> findByNameContainingIgnoreCaseAndAvailableTrue(String name);
}

package com.farmerapp.service;

import com.farmerapp.dto.ProductDtos.*;
import com.farmerapp.exception.BadRequestException;
import com.farmerapp.exception.ResourceNotFoundException;
import com.farmerapp.model.Product;
import com.farmerapp.model.Role;
import com.farmerapp.model.User;
import com.farmerapp.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;

    public ProductResponse create(User farmer, ProductRequest request) {
        if (farmer.getRole() != Role.FARMER) {
            throw new BadRequestException("Only farmers can list products");
        }
        Product product = Product.builder()
                .farmer(farmer)
                .name(request.getName())
                .category(request.getCategory())
                .price(request.getPrice())
                .quantity(request.getQuantity())
                .unit(request.getUnit())
                .description(request.getDescription())
                .imageUrl(request.getImageUrl())
                .available(true)
                .build();
        return toResponse(productRepository.save(product));
    }

    public ProductResponse update(User farmer, Long productId, ProductRequest request) {
        Product product = getOwned(farmer, productId);
        product.setName(request.getName());
        product.setCategory(request.getCategory());
        product.setPrice(request.getPrice());
        product.setQuantity(request.getQuantity());
        product.setUnit(request.getUnit());
        product.setDescription(request.getDescription());
        product.setImageUrl(request.getImageUrl());
        return toResponse(productRepository.save(product));
    }

    public void delete(User farmer, Long productId) {
        Product product = getOwned(farmer, productId);
        productRepository.delete(product);
    }

    public ProductResponse toggleAvailability(User farmer, Long productId) {
        Product product = getOwned(farmer, productId);
        product.setAvailable(!product.isAvailable());
        return toResponse(productRepository.save(product));
    }

    public List<ProductResponse> myProducts(User farmer) {
        return productRepository.findByFarmer(farmer).stream().map(this::toResponse).toList();
    }

    public List<ProductResponse> browseAll() {
        return productRepository.findByAvailableTrue().stream().map(this::toResponse).toList();
    }

    public List<ProductResponse> browseByCategory(String category) {
        return productRepository.findByCategoryIgnoreCaseAndAvailableTrue(category)
                .stream().map(this::toResponse).toList();
    }

    public List<ProductResponse> search(String name) {
        return productRepository.findByNameContainingIgnoreCaseAndAvailableTrue(name)
                .stream().map(this::toResponse).toList();
    }

    public List<ProductResponse> all() {
        return productRepository.findAll().stream().map(this::toResponse).toList();
    }

    private Product getOwned(User farmer, Long productId) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));
        if (!product.getFarmer().getId().equals(farmer.getId())) {
            throw new BadRequestException("You do not own this product");
        }
        return product;
    }

    public ProductResponse toResponse(Product p) {
        return ProductResponse.builder()
                .id(p.getId())
                .farmerId(p.getFarmer().getId())
                .farmerName(p.getFarmer().getFullName())
                .name(p.getName())
                .category(p.getCategory())
                .price(p.getPrice())
                .quantity(p.getQuantity())
                .unit(p.getUnit())
                .description(p.getDescription())
                .imageUrl(p.getImageUrl())
                .available(p.isAvailable())
                .createdAt(p.getCreatedAt())
                .build();
    }
}

package com.farmerapp.service;

import com.farmerapp.dto.OrderDtos.*;
import com.farmerapp.exception.BadRequestException;
import com.farmerapp.exception.ResourceNotFoundException;
import com.farmerapp.model.*;
import com.farmerapp.repository.OrderRepository;
import com.farmerapp.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;

    public OrderResponse placeOrder(User buyer, OrderRequest request) {
        if (buyer.getRole() != Role.BUYER) {
            throw new BadRequestException("Only buyers can place orders");
        }
        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));

        if (!product.isAvailable()) {
            throw new BadRequestException("This product is not available");
        }
        if (request.getQuantity() > product.getQuantity()) {
            throw new BadRequestException("Requested quantity exceeds available stock");
        }

        BigDecimal totalPrice = product.getPrice().multiply(BigDecimal.valueOf(request.getQuantity()));

        Order order = Order.builder()
                .buyer(buyer)
                .product(product)
                .quantity(request.getQuantity())
                .totalPrice(totalPrice)
                .status(OrderStatus.PENDING)
                .build();

        order = orderRepository.save(order);

        product.setQuantity(product.getQuantity() - request.getQuantity());
        if (product.getQuantity() <= 0) {
            product.setAvailable(false);
        }
        productRepository.save(product);

        return toResponse(order);
    }

    public OrderResponse updateStatus(User farmer, Long orderId, OrderStatus newStatus) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));

        if (!order.getProduct().getFarmer().getId().equals(farmer.getId())) {
            throw new BadRequestException("You cannot update this order");
        }

        order.setStatus(newStatus);
        return toResponse(orderRepository.save(order));
    }

    public List<OrderResponse> myOrdersAsBuyer(User buyer) {
        return orderRepository.findByBuyer(buyer).stream().map(this::toResponse).toList();
    }

    public List<OrderResponse> myOrdersAsFarmer(User farmer) {
        return orderRepository.findByProduct_Farmer(farmer).stream().map(this::toResponse).toList();
    }

    public List<OrderResponse> all() {
        return orderRepository.findAll().stream().map(this::toResponse).toList();
    }

    private OrderResponse toResponse(Order o) {
        return OrderResponse.builder()
                .id(o.getId())
                .buyerId(o.getBuyer().getId())
                .buyerName(o.getBuyer().getFullName())
                .productId(o.getProduct().getId())
                .productName(o.getProduct().getName())
                .farmerId(o.getProduct().getFarmer().getId())
                .farmerName(o.getProduct().getFarmer().getFullName())
                .quantity(o.getQuantity())
                .totalPrice(o.getTotalPrice())
                .status(o.getStatus())
                .orderDate(o.getOrderDate())
                .build();
    }
}

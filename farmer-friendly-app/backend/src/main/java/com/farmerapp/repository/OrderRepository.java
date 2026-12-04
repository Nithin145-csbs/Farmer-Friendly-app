package com.farmerapp.repository;

import com.farmerapp.model.Order;
import com.farmerapp.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface OrderRepository extends JpaRepository<Order, Long> {
    List<Order> findByBuyer(User buyer);
    List<Order> findByProduct_Farmer(User farmer);
}

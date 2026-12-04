package com.farmerapp.service;

import com.farmerapp.exception.ResourceNotFoundException;
import com.farmerapp.model.Role;
import com.farmerapp.model.User;
import com.farmerapp.repository.OrderRepository;
import com.farmerapp.repository.ProductRepository;
import com.farmerapp.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;

    public List<User> allUsers() {
        return userRepository.findAll();
    }

    public User setUserActive(Long userId, boolean active) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        user.setActive(active);
        return userRepository.save(user);
    }

    public Map<String, Object> stats() {
        Map<String, Object> stats = new HashMap<>();
        List<User> users = userRepository.findAll();
        stats.put("totalUsers", users.size());
        stats.put("totalFarmers", users.stream().filter(u -> u.getRole() == Role.FARMER).count());
        stats.put("totalBuyers", users.stream().filter(u -> u.getRole() == Role.BUYER).count());
        stats.put("totalProducts", productRepository.count());
        stats.put("totalOrders", orderRepository.count());
        return stats;
    }
}

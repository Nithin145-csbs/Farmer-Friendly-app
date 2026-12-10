package com.farmerapp;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("local")
class LocalStartupTest {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;

    @Test
    void farmerListsProduceAndBuyerPlacesAnOrder() throws Exception {
        register("farmer@example.test", "FARMER");
        register("buyer@example.test", "BUYER");

        String farmerToken = login("farmer@example.test");
        String buyerToken = login("buyer@example.test");
        byte[] product = mvc.perform(post("/api/products")
                .header("Authorization", "Bearer " + farmerToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {"name":"Test Apricots","category":"Fruits","price":15,"quantity":8,"unit":"kg"}
                        """))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsByteArray();
        long productId = json.readTree(product).get("id").asLong();

        mvc.perform(get("/api/products/browse").param("search", "Test Apricots"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").value("Test Apricots"));
        mvc.perform(post("/api/orders")
                .header("Authorization", "Bearer " + buyerToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"productId\":" + productId + ",\"quantity\":2}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("PENDING"));
        mvc.perform(get("/api/orders/as-buyer").header("Authorization", "Bearer " + buyerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].productName").value("Test Apricots"));
    }

    private void register(String email, String role) throws Exception {
        mvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {"fullName":"Smoke Test","email":"%s","password":"test-local-123","role":"%s"}
                        """.formatted(email, role)))
                .andExpect(status().isOk());
    }

    private String login(String email) throws Exception {
        byte[] body = mvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {"email":"%s","password":"test-local-123"}
                        """.formatted(email)))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsByteArray();
        return json.readTree(body).get("token").asText();
    }
}

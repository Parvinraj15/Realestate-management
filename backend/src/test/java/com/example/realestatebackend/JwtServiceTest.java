package com.example.realestatebackend;

import com.example.realestatebackend.security.JwtService;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class JwtServiceTest {

    @Test
    void generateAndValidateToken() {
        JwtService jwtService = new JwtService(
                "RealEstateManagementSuperSecretKeyForJwtSigning2026MustBeLongEnough",
                3600000L
        );

        String token = jwtService.generateToken("owner1", "OWNER");
        assertNotNull(token);
        assertTrue(jwtService.validateToken(token));
        assertEquals("owner1", jwtService.extractUsername(token));
        assertFalse(jwtService.validateToken(token + "tampered"));
    }
}

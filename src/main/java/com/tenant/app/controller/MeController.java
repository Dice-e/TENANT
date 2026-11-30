package com.tenant.app.controller;

import com.tenant.app.dto.MeResponse;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Lets the frontend ask "who am I?" so it can hide the Delete button for USER.
 * Hiding a button is NOT security: the server still enforces the ADMIN-only rule.
 */
@RestController
public class MeController {

    @GetMapping("/api/me")
    public MeResponse me(Authentication authentication) {
        String role = authentication.getAuthorities().stream()
                .findFirst()
                .map(a -> a.getAuthority().replace("ROLE_", ""))
                .orElse("NONE");
        return new MeResponse(authentication.getName(), role);
    }
}

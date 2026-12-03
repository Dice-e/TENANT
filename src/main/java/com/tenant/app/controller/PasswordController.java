package com.tenant.app.controller;

import com.tenant.app.dto.ChangePasswordRequest;
import com.tenant.app.dto.ResetTenantPasswordRequest;
import com.tenant.app.service.PasswordService;
import jakarta.validation.Valid;
import java.security.Principal;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class PasswordController {

    private final PasswordService service;

    public PasswordController(PasswordService service) {
        this.service = service;
    }

    @PutMapping("/api/me/password")
    public ResponseEntity<Void> changeOwnPassword(@Valid @RequestBody ChangePasswordRequest request,
                                                   Principal principal) {
        service.changeTenantPassword(principal.getName(), request.currentPassword(), request.newPassword());
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/api/admin/tenant-password")
    public ResponseEntity<Void> resetTenantPassword(@Valid @RequestBody ResetTenantPasswordRequest request) {
        service.resetTenantPassword(request.username(), request.temporaryPassword());
        return ResponseEntity.noContent().build();
    }
}

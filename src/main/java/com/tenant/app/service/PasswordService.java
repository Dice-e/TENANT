package com.tenant.app.service;

import com.tenant.app.entity.AppUser;
import com.tenant.app.exception.CurrentPasswordMismatchException;
import com.tenant.app.exception.TenantAccountNotFoundException;
import com.tenant.app.repository.AppUserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PasswordService {

    private final AppUserRepository users;
    private final PasswordEncoder encoder;

    public PasswordService(AppUserRepository users, PasswordEncoder encoder) {
        this.users = users;
        this.encoder = encoder;
    }

    @Transactional
    public void changeTenantPassword(String username, String currentPassword, String newPassword) {
        AppUser tenant = users.findByUsername(username).orElseThrow();
        if (!tenant.getRole().equals("TENANT") || !encoder.matches(currentPassword, tenant.getPasswordHash())) {
            throw new CurrentPasswordMismatchException();
        }
        tenant.setPasswordHash(encoder.encode(newPassword));
    }

    @Transactional
    public void resetTenantPassword(String username, String temporaryPassword) {
        AppUser tenant = users.findByUsername(username)
                .filter(user -> user.getRole().equals("TENANT"))
                .orElseThrow(TenantAccountNotFoundException::new);
        tenant.setPasswordHash(encoder.encode(temporaryPassword));
    }
}

package com.tenant.app.config;

import com.tenant.app.entity.AppUser;
import com.tenant.app.repository.AppUserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * Creates the DEMO accounts (staff, admin and two tenants) at every start (H2 is in memory). The passwords are demo-only,
 * localhost-only, and are encoded here, so no hash is kept in source or configuration.
 */
@Component
public class DemoAccountSeeder implements CommandLineRunner {

    private final AppUserRepository repository;
    private final PasswordEncoder encoder;

    public DemoAccountSeeder(AppUserRepository repository, PasswordEncoder encoder) {
        this.repository = repository;
        this.encoder = encoder;
    }

    @Override
    public void run(String... args) {
        if (repository.findByUsername("staff").isEmpty()) {
            repository.save(new AppUser("staff", encoder.encode("staff123"), "USER"));
        }
        if (repository.findByUsername("admin").isEmpty()) {
            repository.save(new AppUser("admin", encoder.encode("admin123"), "ADMIN"));
        }
        // Demo TENANT accounts: the username is the tenant's name and the password is the room number.
        // That is easy to guess, so it is only acceptable for a localhost demo with read-only access to one room.
        if (repository.findByUsername("Demo Tenant A").isEmpty()) {
            repository.save(new AppUser("Demo Tenant A", encoder.encode("1A"), "TENANT", "1A"));
        }
        if (repository.findByUsername("Demo Tenant D").isEmpty()) {
            repository.save(new AppUser("Demo Tenant D", encoder.encode("3B"), "TENANT", "3B"));
        }
    }
}

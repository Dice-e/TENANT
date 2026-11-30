package com.tenant.app.config;

import com.tenant.app.entity.AppUser;
import com.tenant.app.repository.AppUserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * Creates the two DEMO accounts at every start (H2 is in memory). The passwords are demo-only,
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
    }
}

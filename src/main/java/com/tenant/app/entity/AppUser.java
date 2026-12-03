package com.tenant.app.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/**
 * A demo login account (table app_user). It has no relationship to payment records.
 * It is never returned by any API: the password hash must not leave the server.
 */
@Entity
@Table(name = "app_user")
public class AppUser {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 50)
    private String username;

    @Column(nullable = false)
    private String passwordHash;     // BCrypt hash, never the real password

    @Column(nullable = false, length = 20)
    private String role;             // "USER", "ADMIN" or "TENANT" (no ROLE_ prefix)

    @Column(length = 20)
    private String unitNumber;       // only for TENANT accounts: the one room they may see (a plain value, not a relationship)

    protected AppUser() { }          // JPA needs a no-argument constructor

    public AppUser(String username, String passwordHash, String role) {
        this.username = username;
        this.passwordHash = passwordHash;
        this.role = role;
    }

    public AppUser(String username, String passwordHash, String role, String unitNumber) {
        this(username, passwordHash, role);
        this.unitNumber = unitNumber;
    }

    public Long getId() {
        return id;
    }

    public String getUsername() {
        return username;
    }

    public String getPasswordHash() {
        return passwordHash;
    }

    public void setPasswordHash(String passwordHash) {
        this.passwordHash = passwordHash;
    }

    public String getRole() {
        return role;
    }

    public String getUnitNumber() {
        return unitNumber;
    }
}

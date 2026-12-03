package com.tenant.app.exception;

public class TenantAccountNotFoundException extends RuntimeException {

    public TenantAccountNotFoundException() {
        super("Tenant account not found.");
    }
}

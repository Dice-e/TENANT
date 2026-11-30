package com.tenant.app.dto;

/** Who is signed in. Only the username and role: never a password or a hash. */
public record MeResponse(String username, String role) { }

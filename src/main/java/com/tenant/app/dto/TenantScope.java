package com.tenant.app.dto;

/** The one tenant (name and room) a TENANT account may see. Staff and admin have no scope (null). */
public record TenantScope(String tenantName, String unitNumber) { }

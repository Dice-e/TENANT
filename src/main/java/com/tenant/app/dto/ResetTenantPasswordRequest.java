package com.tenant.app.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record ResetTenantPasswordRequest(
        @NotBlank(message = "Enter the tenant username")
        String username,

        @NotBlank(message = "Enter a temporary passphrase")
        @Pattern(regexp = "[\\x20-\\x7E]{15,72}", message = "Use 15 to 72 characters (letters, numbers, spaces or symbols)")
        String temporaryPassword) { }

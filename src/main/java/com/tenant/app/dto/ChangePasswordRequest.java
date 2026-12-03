package com.tenant.app.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record ChangePasswordRequest(
        @NotBlank(message = "Enter your current password")
        String currentPassword,

        @NotBlank(message = "Enter a new passphrase")
        @Pattern(regexp = "[\\x20-\\x7E]{15,72}", message = "Use 15 to 72 characters (letters, numbers, spaces or symbols)")
        String newPassword) { }

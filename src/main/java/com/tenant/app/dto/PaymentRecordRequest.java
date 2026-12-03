package com.tenant.app.dto;

import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDate;

/** What a client sends to create or update a record. The id is never sent by the client. */
public record PaymentRecordRequest(
        @NotBlank(message = "Tenant name is required")
        @Size(max = 100, message = "Tenant name must be at most 100 characters")
        String tenantName,

        @NotBlank(message = "Unit number is required")
        @Size(max = 20, message = "Unit number must be at most 20 characters")
        String unitNumber,

        @NotNull(message = "Amount is required")
        @Positive(message = "Amount must be greater than zero")
        @Digits(integer = 10, fraction = 2, message = "Amount can have at most 10 digits and 2 decimals")
        BigDecimal amount,

        @NotNull(message = "Payment date is required")
        LocalDate paymentDate,

        @NotBlank(message = "Reference number is required")
        @Size(max = 50, message = "Reference number must be at most 50 characters")
        String referenceNumber,

        LocalDate dueDate) { }   // optional: the date the next rent is due

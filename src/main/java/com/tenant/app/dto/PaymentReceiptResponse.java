package com.tenant.app.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public record PaymentReceiptResponse(
        Long id,
        String receiptNumber,
        String tenantName,
        String unitNumber,
        BigDecimal amount,
        LocalDate paymentDate,
        String referenceNumber,
        LocalDate dueDate,
        LocalDateTime issuedAt) { }

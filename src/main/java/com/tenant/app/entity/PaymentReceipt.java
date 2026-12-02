package com.tenant.app.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

/** Immutable snapshot of the record values when its receipt was issued. */
@Entity
@Table(name = "payment_receipt")
public class PaymentReceipt {

    // Keep the snapshot after deleting its editable source record.
    @Id
    @Column(updatable = false)
    private Long id;

    @Column(nullable = false, unique = true, updatable = false, length = 40)
    private String receiptNumber;

    @Column(nullable = false, updatable = false, length = 100)
    private String tenantName;

    @Column(nullable = false, updatable = false, length = 20)
    private String unitNumber;

    @Column(nullable = false, updatable = false, precision = 12, scale = 2)
    private BigDecimal amount;

    @Column(nullable = false, updatable = false)
    private LocalDate paymentDate;

    @Column(nullable = false, updatable = false, length = 50)
    private String referenceNumber;

    @Column(updatable = false)
    private LocalDate dueDate;

    @Column(nullable = false, updatable = false)
    private LocalDateTime issuedAt;

    protected PaymentReceipt() { }

    public PaymentReceipt(RentPaymentRecord record) {
        id = record.getId();
        receiptNumber = "SPR-" + UUID.randomUUID();
        tenantName = record.getTenantName();
        unitNumber = record.getUnitNumber();
        amount = record.getAmount();
        paymentDate = record.getPaymentDate();
        referenceNumber = record.getReferenceNumber();
        dueDate = record.getDueDate();
        issuedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public String getReceiptNumber() { return receiptNumber; }
    public String getTenantName() { return tenantName; }
    public String getUnitNumber() { return unitNumber; }
    public BigDecimal getAmount() { return amount; }
    public LocalDate getPaymentDate() { return paymentDate; }
    public String getReferenceNumber() { return referenceNumber; }
    public LocalDate getDueDate() { return dueDate; }
    public LocalDateTime getIssuedAt() { return issuedAt; }
}

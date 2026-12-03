package com.tenant.app.service;

import com.tenant.app.dto.PaymentRecordRequest;
import com.tenant.app.dto.PaymentRecordResponse;
import com.tenant.app.dto.TenantScope;
import com.tenant.app.entity.RentPaymentRecord;
import com.tenant.app.exception.DuplicateReferenceException;
import com.tenant.app.exception.RecordNotFoundException;
import com.tenant.app.repository.PaymentRecordRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Business rules for payment records (Chapter 4.6).
 * This class knows nothing about HTTP: no ResponseEntity, no status codes.
 * The controller picks status codes; the exception handler turns our exceptions into 404 and 409.
 */
@Service
public class PaymentRecordService {

    private final PaymentRecordRepository repository;

    public PaymentRecordService(PaymentRecordRepository repository) {
        this.repository = repository;
    }

    @Transactional
    public PaymentRecordResponse create(PaymentRecordRequest req) {
        if (repository.existsByReferenceNumber(req.referenceNumber())) {
            throw new DuplicateReferenceException(req.referenceNumber());
        }
        RentPaymentRecord saved = repository.save(new RentPaymentRecord(
                req.tenantName(), req.unitNumber(), req.amount(),
                req.paymentDate(), req.referenceNumber()));
        saved.setDueDate(req.dueDate());
        saved = repository.save(saved);
        return toResponse(saved);
    }

    /** Staff and admin: all records, optionally filtered by unit. */
    public List<PaymentRecordResponse> list(String unitNumber) {
        return list(unitNumber, null);
    }

    /**
     * A TENANT sees current live records for their own name and unit; staff and admin may filter by unit.
     */
    public List<PaymentRecordResponse> list(String unitNumber, TenantScope scope) {
        if (scope != null) {
            return repository.findByTenantNameAndUnitNumber(scope.tenantName(), scope.unitNumber())
                    .stream().map(this::toResponse).toList();
        }
        List<RentPaymentRecord> records = (unitNumber == null || unitNumber.isBlank())
                ? repository.findAll()
                : repository.findByUnitNumber(unitNumber.trim());
        return records.stream().map(this::toResponse).toList();
    }

    public PaymentRecordResponse getById(Long id) {
        return getById(id, null);
    }

    /** Tenant access is checked against the current record name and unit. */
    public PaymentRecordResponse getById(Long id, TenantScope scope) {
        if (scope != null) {
            return repository.findById(id)
                    .filter(r -> scope.tenantName().equals(r.getTenantName())
                            && scope.unitNumber().equals(r.getUnitNumber()))
                    .map(this::toResponse)
                    .orElseThrow(() -> new RecordNotFoundException(id));
        }
        return repository.findById(id)
                .map(this::toResponse)
                .orElseThrow(() -> new RecordNotFoundException(id));
    }

    @Transactional
    public PaymentRecordResponse update(Long id, PaymentRecordRequest req) {
        // Missing id must say 404, so this check comes before the duplicate check.
        RentPaymentRecord record = repository.findById(id)
                .orElseThrow(() -> new RecordNotFoundException(id));
        // Reject only if ANOTHER record uses this reference. A record may keep its own.
        if (repository.existsByReferenceNumberAndIdNot(req.referenceNumber(), id)) {
            throw new DuplicateReferenceException(req.referenceNumber());
        }
        record.setTenantName(req.tenantName());
        record.setUnitNumber(req.unitNumber());
        record.setAmount(req.amount());
        record.setPaymentDate(req.paymentDate());
        record.setReferenceNumber(req.referenceNumber());
        record.setDueDate(req.dueDate());
        return toResponse(repository.save(record));
    }

    public void delete(Long id) {
        if (!repository.existsById(id)) {
            throw new RecordNotFoundException(id);
        }
        repository.deleteById(id);
    }

    private PaymentRecordResponse toResponse(RentPaymentRecord r) {   // entity to DTO
        return new PaymentRecordResponse(r.getId(), r.getTenantName(), r.getUnitNumber(),
                r.getAmount(), r.getPaymentDate(), r.getReferenceNumber(), r.getDueDate());
    }

}

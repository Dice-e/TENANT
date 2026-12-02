package com.tenant.app.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.tenant.app.dto.PaymentRecordRequest;
import com.tenant.app.dto.PaymentRecordResponse;
import com.tenant.app.dto.TenantScope;
import com.tenant.app.entity.PaymentReceipt;
import com.tenant.app.entity.RentPaymentRecord;
import com.tenant.app.exception.DuplicateReferenceException;
import com.tenant.app.exception.RecordNotFoundException;
import com.tenant.app.repository.PaymentRecordRepository;
import com.tenant.app.repository.PaymentReceiptRepository;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

/** Tests the business rules without Spring or a database: the repository is a mock. */
@ExtendWith(MockitoExtension.class)
class PaymentRecordServiceTest {

    @Mock
    private PaymentRecordRepository repository;

    @Mock
    private PaymentReceiptRepository receiptRepository;

    @InjectMocks
    private PaymentRecordService service;

    private PaymentRecordRequest request(String reference) {
        return new PaymentRecordRequest("Demo Tenant A", "1A", new BigDecimal("7500.00"),
                LocalDate.of(2026, 10, 1), reference, LocalDate.of(2026, 11, 5));
    }

    private RentPaymentRecord existing(String reference) {
        return new RentPaymentRecord("Demo Tenant A", "1A", new BigDecimal("7500.00"),
                LocalDate.of(2026, 10, 1), reference);
    }

    @Test
    void createRejectsAReferenceThatAlreadyExists() {
        when(repository.existsByReferenceNumber("REF-1")).thenReturn(true);

        assertThrows(DuplicateReferenceException.class, () -> service.create(request("REF-1")));
        verify(repository, never()).save(any());
    }

    @Test
    void updateAllowsARecordToKeepItsOwnReference() {
        RentPaymentRecord record = existing("REF-1");
        when(repository.findById(1L)).thenReturn(Optional.of(record));
        when(repository.existsByReferenceNumberAndIdNot("REF-1", 1L)).thenReturn(false);
        when(repository.save(record)).thenReturn(record);

        PaymentRecordResponse result = service.update(1L, request("REF-1"));

        assertEquals("REF-1", result.referenceNumber());
    }

    @Test
    void updateRejectsAReferenceUsedByAnotherRecord() {
        when(repository.findById(1L)).thenReturn(Optional.of(existing("REF-1")));
        when(repository.existsByReferenceNumberAndIdNot("REF-2", 1L)).thenReturn(true);

        assertThrows(DuplicateReferenceException.class, () -> service.update(1L, request("REF-2")));
        verify(repository, never()).save(any());
    }

    @Test
    void updateOfAMissingIdIsNotFoundBeforeAnyDuplicateCheck() {
        when(repository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(RecordNotFoundException.class, () -> service.update(99L, request("REF-1")));
        verify(repository, never()).existsByReferenceNumberAndIdNot(any(), any());
    }

    @Test
    void getByIdOfAMissingIdIsNotFound() {
        when(repository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(RecordNotFoundException.class, () -> service.getById(99L));
    }

    @Test
    void tenantListIsRestrictedToTheirOwnNameAndUnitWhateverFilterIsAsked() {
        when(receiptRepository.findByTenantNameAndUnitNumber("Demo Tenant A", "1A"))
                .thenReturn(java.util.List.of(new PaymentReceipt(existing("REF-1"))));

        var result = service.list("3B", new TenantScope("Demo Tenant A", "1A"));

        assertEquals(1, result.size());
        verify(repository, never()).findAll();
        verify(repository, never()).findByUnitNumber("3B");
    }

    @Test
    void tenantAskingForAnotherUnitsRecordGetsNotFound() {
        when(receiptRepository.findById(5L)).thenReturn(Optional.of(new PaymentReceipt(existing("REF-1"))));

        assertThrows(RecordNotFoundException.class,
                () -> service.getById(5L, new TenantScope("Demo Tenant D", "3B")));
    }

    @Test
    void tenantSharingARoomCannotReadAnotherTenantsRecord() {
        when(receiptRepository.findById(5L)).thenReturn(Optional.of(new PaymentReceipt(existing("REF-1"))));

        assertThrows(RecordNotFoundException.class,
                () -> service.getById(5L, new TenantScope("Someone Else", "1A")));
    }

    @Test
    void tenantMayReadARecordInTheirOwnUnit() {
        when(receiptRepository.findById(5L)).thenReturn(Optional.of(new PaymentReceipt(existing("REF-1"))));

        assertEquals("REF-1", service.getById(5L, new TenantScope("Demo Tenant A", "1A")).referenceNumber());
    }

    @Test
    void createStoresTheDueDate() {
        when(repository.existsByReferenceNumber("REF-9")).thenReturn(false);
        when(repository.save(any(RentPaymentRecord.class))).thenAnswer(i -> i.getArgument(0));

        PaymentRecordResponse result = service.create(request("REF-9"));

        assertEquals(LocalDate.of(2026, 11, 5), result.dueDate());
    }

    @Test
    void deleteOfAMissingIdIsNotFound() {
        when(repository.existsById(99L)).thenReturn(false);

        assertThrows(RecordNotFoundException.class, () -> service.delete(99L));
        verify(repository, never()).deleteById(any());
    }
}

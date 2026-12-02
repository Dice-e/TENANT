package com.tenant.app.repository;

import com.tenant.app.entity.PaymentReceipt;
import java.util.List;
import java.util.Optional;
import org.springframework.data.repository.Repository;

/** Read and create only: issued receipt snapshots have no update or delete operations. */
public interface PaymentReceiptRepository extends Repository<PaymentReceipt, Long> {

    Optional<PaymentReceipt> findById(Long id);

    List<PaymentReceipt> findByTenantNameAndUnitNumber(String tenantName, String unitNumber);

    <S extends PaymentReceipt> S save(S receipt);
}

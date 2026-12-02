package com.tenant.app.service;

import com.tenant.app.dto.PaymentRecordRequest;
import com.tenant.app.repository.PaymentRecordRepository;
import java.math.BigDecimal;
import java.time.LocalDate;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

/**
 * Adds a few INVENTED demo records each time the app starts (the H2 database is in memory,
 * so it is empty at every start). Names and numbers are made up for demonstration only.
 */
@Component
public class SampleDataSeeder implements CommandLineRunner {

    private final PaymentRecordRepository repository;
    private final PaymentRecordService service;

    public SampleDataSeeder(PaymentRecordRepository repository, PaymentRecordService service) {
        this.repository = repository;
        this.service = service;
    }

    @Override
    public void run(String... args) {
        if (repository.count() > 0) {
            return;   // do not add twice
        }
        seed("Demo Tenant A", "1A", "7500.00", LocalDate.of(2026, 10, 1), "DEMO-0001", LocalDate.of(2026, 12, 1));
        seed("Demo Tenant B", "1B", "8200.00", LocalDate.of(2026, 10, 3), "DEMO-0002", LocalDate.of(2026, 12, 3));
        seed("Demo Tenant C", "2A", "6900.50", LocalDate.of(2026, 10, 5), "DEMO-0003", LocalDate.of(2026, 12, 5));
        seed("Demo Tenant D", "3B", "9100.00", LocalDate.of(2026, 10, 8), "DEMO-0004", LocalDate.of(2026, 12, 8));
        seed("Demo Tenant E", "3B", "9100.00", LocalDate.of(2026, 11, 8), "DEMO-0005", LocalDate.of(2026, 12, 8));
        seed("Demo Tenant F", "4C", "7750.00", LocalDate.of(2026, 11, 2), "DEMO-0006", LocalDate.of(2026, 12, 2));
    }

    private void seed(String tenant, String unit, String amount, LocalDate paymentDate,
                      String reference, LocalDate dueDate) {
        service.create(new PaymentRecordRequest(tenant, unit, new BigDecimal(amount),
                paymentDate, reference, dueDate));
    }
}

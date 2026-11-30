package com.tenant.app.service;

import com.tenant.app.entity.RentPaymentRecord;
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

    public SampleDataSeeder(PaymentRecordRepository repository) {
        this.repository = repository;
    }

    @Override
    public void run(String... args) {
        if (repository.count() > 0) {
            return;   // do not add twice
        }
        repository.save(new RentPaymentRecord("Demo Tenant A", "1A",
                new BigDecimal("7500.00"), LocalDate.of(2026, 10, 1), "DEMO-0001"));
        repository.save(new RentPaymentRecord("Demo Tenant B", "1B",
                new BigDecimal("8200.00"), LocalDate.of(2026, 10, 3), "DEMO-0002"));
        repository.save(new RentPaymentRecord("Demo Tenant C", "2A",
                new BigDecimal("6900.50"), LocalDate.of(2026, 10, 5), "DEMO-0003"));
        repository.save(new RentPaymentRecord("Demo Tenant D", "3B",
                new BigDecimal("9100.00"), LocalDate.of(2026, 10, 8), "DEMO-0004"));
        repository.save(new RentPaymentRecord("Demo Tenant E", "3B",
                new BigDecimal("9100.00"), LocalDate.of(2026, 11, 8), "DEMO-0005"));
        repository.save(new RentPaymentRecord("Demo Tenant F", "4C",
                new BigDecimal("7750.00"), LocalDate.of(2026, 11, 2), "DEMO-0006"));
    }
}

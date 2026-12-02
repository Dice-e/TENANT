package com.tenant.app.controller;

import com.tenant.app.config.AppUserPrincipal;
import com.tenant.app.dto.PaymentRecordRequest;
import com.tenant.app.dto.PaymentRecordResponse;
import com.tenant.app.dto.PaymentReceiptResponse;
import com.tenant.app.service.PaymentRecordService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * REST endpoints for payment records (Chapter 4.2, 4.6).
 * Thin on purpose: it reads the request, calls the service, and chooses the status code.
 * Rules live in the service. 404 and 409 come from exceptions handled by GlobalExceptionHandler.
 */
@RestController
@RequestMapping("/api/payment-records")
public class PaymentRecordController {

    private final PaymentRecordService service;

    public PaymentRecordController(PaymentRecordService service) {   // constructor injection
        this.service = service;
    }

    @GetMapping
    public List<PaymentRecordResponse> list(@RequestParam(required = false) String unitNumber,
                                            @AuthenticationPrincipal AppUserPrincipal me) {
        return service.list(unitNumber, me.scope());                                 // 200
    }

    @GetMapping("/{id}")
    public PaymentRecordResponse getOne(@PathVariable Long id,
                                        @AuthenticationPrincipal AppUserPrincipal me) {
        return service.getById(id, me.scope());                                       // 200
    }

    @GetMapping("/{id}/receipt")
    public PaymentReceiptResponse getReceipt(@PathVariable Long id,
                                             @AuthenticationPrincipal AppUserPrincipal me) {
        return service.getReceipt(id, me.scope());
    }

    @PostMapping
    public ResponseEntity<PaymentRecordResponse> create(@Valid @RequestBody PaymentRecordRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(req));     // 201
    }

    @PutMapping("/{id}")
    public PaymentRecordResponse update(@PathVariable Long id,
                                        @Valid @RequestBody PaymentRecordRequest req) {
        return service.update(id, req);                                                 // 200
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();                                      // 204
    }
}

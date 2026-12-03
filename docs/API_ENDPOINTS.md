# API Endpoints

Owner: Member 4. Base URL `http://localhost:8080`. All endpoints need HTTP Basic credentials.
Status column: **tested** = seen working against the running app on 2026-11-30 (browser, and Postman 16 of 16 passed). Rows marked "not run" in the table below were later covered by the Postman run: 400, 404, 200 on update and 204 on delete all returned the expected status.

| Method | Path | Role | Success | Errors | Status |
|---|---|---|---|---|---|
| GET | `/api/payment-records` | USER, ADMIN; TENANT sees snapshots | 200 list | 401 | tested before snapshot behavior; updated behavior not run |
| GET | `/api/payment-records?unitNumber=3B` | USER, ADMIN; TENANT (own snapshots, filter ignored) | 200 filtered list | 401 | tested before snapshot behavior; updated behavior not run |
| GET | `/api/payment-records/{id}` | USER, ADMIN; TENANT sees own snapshot | 200 | 401, 404 | tested before snapshot behavior; updated behavior not run |
| GET | `/api/payment-records/{id}/receipt` | USER, ADMIN, matching TENANT | 200 immutable snapshot | 401, 404 | not run |
| POST | `/api/payment-records` | USER, ADMIN | 201 + generated id | 400, 401, 403 (CSRF), 409 | 201 and 409 tested; 400 not run |
| PUT | `/api/payment-records/{id}` | USER, ADMIN | 200 | 400, 401, 403 (CSRF), 404, 409 | 409 tested; 200 own-reference not confirmed |
| DELETE | `/api/payment-records/{id}` | ADMIN only | 204 | 401, 403, 404 | USER 403 tested; ADMIN delete tested in browser |
| GET | `/api/me` | USER, ADMIN, TENANT | 200 `{username, role}` | 401 | tested (used by sign-in) |
| PUT | `/api/me/password` | TENANT only | 204 | 400, 401, 403 (CSRF) | not run |
| PUT | `/api/admin/tenant-password` | ADMIN only | 204 | 400, 401, 403 (role or CSRF), 404 | not run |

## Request body (POST and PUT)

```json
{
  "tenantName": "Demo Tenant A",
  "unitNumber": "3B",
  "amount": 7500.00,
  "paymentDate": "2026-11-30",
  "referenceNumber": "DEMO-1001",
  "dueDate": "2026-12-01"
}
```
`dueDate` is optional (the next date rent is due). `id` is never sent; the database generates it.

## Response body (record)

```json
{ "id": 7, "tenantName": "Demo Tenant A", "unitNumber": "3B", "amount": 7500.00, "paymentDate": "2026-11-30", "referenceNumber": "DEMO-1001", "dueDate": "2026-12-01" }
```

## Receipt snapshot

Creating a record also creates a separate receipt snapshot in the same transaction. Its receipt number is a generated `SPR-` UUID; response `id` matches the source record id. `GET /api/payment-records/{id}/receipt` reads that snapshot; later edits or deletion of the live record do not change or remove it. Tenants can only read snapshots issued to their own name and unit. The receipt endpoint has not yet been run against this implementation.

Example shape (illustrative; not yet observed from a run):

```json
{ "id": 7, "receiptNumber": "SPR-550e8400-e29b-41d4-a716-446655440000", "tenantName": "Demo Tenant A", "unitNumber": "3B", "amount": 7500.00, "paymentDate": "2026-11-30", "referenceNumber": "DEMO-1001", "dueDate": "2026-12-01", "issuedAt": "2026-12-03T14:30:00" }
```

## Tenant accounts (role TENANT)

| Action | Result |
|---|---|
| GET list | 200, only immutable receipt copies whose tenantName and unitNumber equal the account's own name and room (any `?unitNumber=` is ignored) |
| GET one / receipt | 200 for own snapshot; **404** for anyone else's (same as a missing receipt) |
| POST, PUT, DELETE | **403** (role refusal; the CSRF token must still be valid) |
| PUT own password | 204 on success; 400 for invalid current password or passphrase |

Passphrases must contain 15 to 72 printable ASCII characters. Admin password reset accepts only a TENANT username; it stores a hash and never returns the temporary passphrase.

## Error bodies

| Status | Format | Example |
|---|---|---|
| 400 | JSON map field to message | `{"tenantName":"Tenant name is required"}` |
| 404 | plain text | `Payment record not found with id 99999` (exact wording: see `GlobalExceptionHandler`) |
| 409 | plain text | `Reference number 'DEMO-0001' is already used by another record` (seen in the browser) |
| 401, 403 | produced by Spring Security before the controller; not this format | |

## Write requests need a CSRF token
See section 4 of `API_TESTING_GUIDE.md`.

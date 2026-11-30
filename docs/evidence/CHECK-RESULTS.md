# The ten SD1 checks: results

Rule: only mark Pass for what was actually seen. "Browser" means the Palette 2 page on `localhost:8080` calling the real API. Screenshots are kept by Member 1 (not in the repo yet).
Run on 2026-11-30, app started from IntelliJ (Java 26 runtime, Spring Boot 3.5.15).

| # | Check | Expected | Actual (what was seen) | Result |
|---|---|---|---|---|
| 1 | Create a valid record | 201 + generated id | "Record saved", new record opened as `#record/7` (id 7) | Pass (browser; status code not read) |
| 2 | List, get by id, filter | 200 + matching data | 6 sample records listed; detail page opened; filter `3B` returned DEMO-0004 and DEMO-0005 | Pass (browser) |
| 3 | Update; unchanged reference stays valid | 200; GET shows change | As `staff`, edited DEMO-0001 and changed only the amount (7,500 to 6,500), keeping its own reference. Saved with "Record saved."; no 409; the list then showed 6,500.00 (read back from the database) | Pass (browser) |
| 4 | Delete as ADMIN, then GET gives 404 | 204; then 404 | As `admin`: "Record deleted." and list back to 6 records. Later `#record/7` showed "Payment record with id 7 not found". (Screenshots were taken minutes apart; re-do in one run for the final evidence.) | Pass (browser; status codes not read) |
| 5 | Invalid input | 400 + messages | Edit form with empty tenant name and amount -6500 showed "Tenant name is required" and "Amount must be greater than zero" under the right fields | Pass (browser; status code not read) |
| 6 | Nonexistent id | 404 + message | Opened `#record/99999` as `staff`; returned to the list with the banner "Payment record with id 99999 not found" | Pass (browser; status code not read) |
| 7 | Duplicate reference on create and update | 409; data unchanged | Create: "already used by another record" on the reference field. Update to `DEMO-0001`: same message | Pass (browser) |
| 8 | 401 with no credentials / wrong password | 401 | Wrong password showed "Wrong username or password" in the page, no browser popup. Opening `/api/payment-records` in a new tab with no credentials showed Spring's error page "type=Unauthorized, status=401" and no login popup | Pass (browser) |
| 9 | DELETE as USER with valid CSRF | 403; record remains | Console call `Tenant.api.remove(7)` as `staff` returned 403 (the same session's POST had succeeded, so the CSRF token was valid). Record-remains check to be confirmed | Pass (403 seen) |
| 10 | Stored by JPA, fetched in a separate request | same data; console `insert` | As `staff`, created record 7 (`Demo1`, `test 1`, 5,000.00); "Record saved"; the list then showed "7 records" (separate request to the database). The `insert` line for this record was not captured in a screenshot (the seeding inserts are in the startup log) | Pass (browser) |

Service unit tests (`PaymentRecordServiceTest`, Mockito, run from IntelliJ 2026-11-30): **6 tests passed, 6 total, 2 sec 220 ms, exit code 0**. Covers: create rejects duplicate; update keeps its own reference; update rejects another record's reference; update of missing id gives 404 before the duplicate check; get and delete of missing id give 404. Red console text was only Mockito/JDK 26 agent warnings.
`TenantApplicationTests` (context load): not run yet.
Postman collection (`postman/TENANT-API-Collection.json`): **generated, not executed**.

## Responsive layout (seen by Member 1, 2026-11-30)

In a narrow browser window (about 340 px wide) the page showed record cards and a bottom tab bar (Home, Payment records, New record). On a wide window it showed the sidebar and the table. Screenshots kept by Member 1.

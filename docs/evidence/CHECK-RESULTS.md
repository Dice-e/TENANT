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
`TenantApplicationTests` (full Spring context load, run from IntelliJ 2026-11-30 10:11): context started in 5.113 s (both tables created, security wired, 2 demo accounts and 6 sample records seeded); process finished with exit code 0. The IntelliJ results panel was not captured, only the console log.
Postman collection (`../../postman/TENANT-API-Collection.json`), run with Postman Collection Runner on 2026-11-30 at 10:09 against the freshly restarted app: **16 requests, Passed 16, Failed 0, Errors 0** (4 s 473 ms, average response 207 ms). The Console showed `X-XSRF-TOKEN header added` before each write request, so the 403 on request 9 (DELETE as `staff`) is a role refusal, not a missing token.

History, kept honestly: the first runs (7 passed, 9 failed) returned 403 on every write because the script could not read the cookie; the passing 403 shown for request 9 in that run was **not** valid evidence for that reason. The script was changed to save the token from the `Set-Cookie` header of request 0, and the full run then passed.

Status codes confirmed by the Postman run: create 201; list, get, filter, update 200; invalid input 400; nonexistent id 404; duplicate create and update 409; no credentials and wrong password 401; DELETE as USER 403; fetch after create 200; DELETE as ADMIN 204; get deleted record 404. Screenshots: Runner summary and the Console, kept by Member 1.

## Responsive layout (seen by Member 1, 2026-11-30)

In a narrow browser window (about 340 px wide) the page showed record cards and a bottom tab bar (Home, Payment records, New record). On a wide window it showed the sidebar and the table. Screenshots kept by Member 1.

## Password management (reported by Member 1)

| Check | Result | Note |
|---|---|---|
| Tenant changes password | Pass (reported) | Member 1 says it worked on their device; no saved evidence supplied |
| Short passphrase is refused | Pass (reported) | Member 1 says it worked on their device; no saved evidence supplied |
| Admin resets tenant password | Pass (reported) | Member 1 says it worked on their device; no saved evidence supplied |
| Old password `1A` stops working after change | Pass (reported) | Member 1 says it worked on their device; no saved evidence supplied |
| Wrong current password is rejected | Not run | Awaiting Member 1 |
| Reset endpoint rejects staff | Not run | Awaiting Member 1 |
| Reset endpoint rejects tenant | Not run | Awaiting Member 1 |
| Name/unit-based passphrases | Not run | Awaiting Member 1 |

## Current tenant records and password feature (Codex verification)

On 2026-12-03, `mvn test` passed in a fresh Git worktree at commit `eb0e3b3`: **12 tests passed, 0 failures, 0 errors**. This is a fresh local worktree, not a clone from GitHub; the push was blocked by the configured proxy, so the GitHub branch was not verified.

## Tenant sign-in and due date (added 2026-11-30)

Status: **generated and inspected only. Not yet compiled or run with Spring.** Nothing below is a Pass until Member 1 runs it.

| Check | Expected | Actual | Result |
|---|---|---|---|
| Frontend against a stand-in server (Playwright, not the real API) | 40 checks, including tenant sees only own name and room, no write buttons, due date shown | 40 of 40 passed on the stand-in; this proves the page logic only | Pass (stand-in only) |
| `mvn test` (adds 4 tenant and due-date unit tests) | all tests pass | not run | Not run |
| `mvn spring-boot:run`, sign in as `Demo Tenant A` / `1A` | list shows only DEMO-0001 with due date 2026-12-01 | not run | Not run |
| Postman 11a to 11d (tenant list, create 403, other tenant 404, delete 403) | 200, 403, 404, 403 | not run | Not run |
| Postman 1 (staff create now sends `dueDate`) | 201 and `dueDate` returned | not run | Not run |

## Rerun on latest main (2026-12-04)

Postman Collection Runner at 08:42, app freshly restarted: 22 tests, 22 passed, 0 failed, 0 errors. An earlier run at 08:39 had 17 passed and 5 failed (tenant requests returned 401). It passed after restarting the app; the likely cause was a tenant password changed during manual testing. Screenshots are in `2026-12-04`.

| Check | Expected | Actual | Result | Screenshot |
|---|---|---|---|---|
| 1. Create valid record | 201 + generated id | 201, id 7, due date 2026-12-05 returned | Pass | check01 |
| 2. List, get, filter | 200 + matching data | 200 for list, get id 7 and filter 9Z; matching record | Pass | check02a, 02b, 02c |
| 3. Update, same reference | 200; later GET shows change | 200; amount 1000 to 2000, PM-001 kept; later GET shows 2000. The request sent no due date, so it became null | Pass | check03, 03-09-10 |
| 4. Delete as ADMIN | 204; then 404 | 204; then 404 "Payment record with id 7 not found" | Pass | check04a, 04b |
| 5. Invalid input | 400 + message | 400; messages for amount, tenant name, payment date | Pass | check05 |
| 6. Nonexistent id | 404 + message | 404 "Payment record with id 99999 not found" | Pass | check06 |
| 7. Duplicate on create and update | 409; data unchanged | 409 for PM-001 (create) and DEMO-0001 (update); later GET shows id 7 still PM-001 | Pass | check07a, 07b, 03-09-10 |
| 8. No or wrong credentials | 401 | 401 for both | Pass | check08a, 08b |
| 9. DELETE as USER | 403; record remains | 403; later GET still returns id 7 | Pass | check09, 03-09-10 |
| 10. Separate fetch after create | Stored record returned | Separate GET returned id 7 with 200 | Pass | check02b, 03-09-10 |

Tenant requests 11a to 11d also passed in the same run.

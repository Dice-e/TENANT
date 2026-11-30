# CONTRIBUTION_TRACKER.md

This file records **evidence** of each member's work. Fill it in from GitHub (issues, PRs, reviews) and from real test runs. Do not write anything here that you cannot point to.

Status words: `Not started`, `In progress`, `Review`, `Done (verified)`. Use "Done (verified)" only when the PR is merged and the test was actually run.

Last reviewed: 2026-11-30 (by Member 1 with Claude, from GitHub and the test run; team check-in not held yet)

## Tracker

Names are placeholders until the team supplies them.

| Member | Name | Responsibilities | Issues | Status | PRs | Verified files | Tests completed | Docs completed | Defense readiness | Blockers |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | (TBD) | Lead, frontend, integration, docs, reviews | T-01 to T-04 | Review | PR #38 (open) | `static/**`; with Claude, also the code listed for Members 3 to 6 | Browser checks (see below); 6 unit tests passed | README, evidence, API endpoints, Postman | Not checked | deadline pressure; members 4 to 6 have no own code |
| 2 | (TBD) | Entity, DTOs, repository, filter | T-05 to T-07 | Not started | none | none | none | none | Not checked | none |
| 3 | (TBD) | Service, unique rule, sample data | T-08 to T-10 | In progress | #37 merged (service `create`) | `PaymentRecordService.create` | none by this member | none | Not checked | update, get, delete, seeding were completed by Member 1 with Claude in PR #38 |
| 4 | (TBD) | Controllers, endpoint docs | T-11 to T-13 | Not started | none | none | none | none | Not checked | controller and `API_ENDPOINTS.md` were written by Member 1 with Claude in PR #38 |
| 5 | (TBD) | Security, accounts, CSRF, `/api/me` | T-14 to T-17 | Not started | none | none | none | none | Not checked | security code was written by Member 1 with Claude in PR #38 |
| 6 | (TBD) | Validation, errors, Postman, ten checks | T-18 to T-21 | Not started | none | none | none | none | Not checked | validation, Postman and check results were done by Member 1 with Claude in PR #38 |

Defense readiness values: `Not checked`, `Needs teaching`, `Can explain with help`, `Ready`.

## What counts as evidence

| Counts | Does not count alone |
|---|---|
| Merged PRs with real test steps | Number of commits |
| Passing checks with saved responses | Messages in the group chat |
| Written docs and guides | Being "present" in meetings |
| Helpful reviews with comments | Code the member cannot explain |
| Debugging notes (problem, cause, fix) | Code generated but never run |

## Review procedure (every 2 to 3 days; weekly if the schedule stretches)

Member 1 leads a 15 minute check-in with all six:

1. Open the board. Each member shows their cards and PR links.
2. Update the table above from what is on GitHub, not from memory.
3. Ask each member one question about their own code (use the questions in their guide). Record the readiness value.
4. Write blockers and who will help.
5. Check that each member has at least one PR or review since the last check. If someone has none, agree on a small next task for them.
6. Set the **Last reviewed** date.

## Check-in log

| Date | Who attended | Notes (real outcomes only) |
|---|---|---|
| | | |

## Ten SD1 checks (filled by Member 6 after running them)

| No. | Check | Status | Evidence file |
|---|---|---|---|
| 1 | Create valid record | Pass (browser, 2026-11-30) | `docs/evidence/CHECK-RESULTS.md` |
| 2 | List, get by ID, filter | Pass (browser) | `docs/evidence/CHECK-RESULTS.md` |
| 3 | Update, same reference stays valid | Pass (browser) | `docs/evidence/CHECK-RESULTS.md` |
| 4 | Delete as ADMIN, then 404 | Pass (browser; re-do in one run) | `docs/evidence/CHECK-RESULTS.md` |
| 5 | Invalid input, 400 | Pass (browser) | `docs/evidence/CHECK-RESULTS.md` |
| 6 | Nonexistent ID, 404 | Pass (browser) | `docs/evidence/CHECK-RESULTS.md` |
| 7 | Duplicate on create and update, 409 | Pass (browser) | `docs/evidence/CHECK-RESULTS.md` |
| 8 | No credentials and wrong password, 401 | Pass (browser): 401 with no credentials and with wrong password | `docs/evidence/CHECK-RESULTS.md` |
| 9 | DELETE as USER, 403, record remains | Pass: 403 seen via console call | `docs/evidence/CHECK-RESULTS.md` |
| 10 | Create then fetch separately (JPA stored it) | Pass (browser): created, then listed from the database | `docs/evidence/CHECK-RESULTS.md` |

## Final contribution statement

Written at the end for the write-up. One short paragraph per member describing what they built, based on the table and PRs above. (Not written yet.)

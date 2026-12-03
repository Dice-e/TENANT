# TENANT: Tenant Payment Management System

A Software Development 1 (SD1) final project by a six-member team.

TENANT helps a small, **fictional** rental organization (Sampaguita Apartments) keep rent **payment records** in one place. Staff can add, view, search by unit, and correct records. Only an admin can delete.

> **Records and receipt copies.** TENANT does not process payments or verify bank and e-wallet transfers. When staff save a record, the app creates a separate, uneditable receipt snapshot from the entered details. Editing or deleting the live record does not change the issued copy. See `PROJECT_SCOPE.md`.

## Project status

Last updated: 2026-12-03. "Seen running" means someone ran it on a laptop and saw the result (details in `docs/evidence/CHECK-RESULTS.md`).

| Area | Status |
|---|---|
| Official receipt snapshots | Implemented in this branch; not yet run or tested |
| Tenant password change and admin tenant reset | Implemented and compiled; behavior not yet tested |
| Documentation and member guides | Written |
| Backend: entity, DTOs, repository, validation, error handler | Seen running (app starts, tables created, validation messages seen) |
| Backend: service with unique-reference rule | Seen running; 6 Mockito unit tests passed |
| Backend: controller, security (HTTP Basic, BCrypt, USER/ADMIN, CSRF), sample data | Seen running in the browser (sign-in, list, filter, create, duplicate 409, USER delete 403, ADMIN delete) |
| Frontend: Palette 2 responsive screens connected to the API | Seen running on desktop. Phone layout (cards and bottom tab bar) seen in a narrow real browser window |
| Ten SD1 checks | All 10 seen in the browser, and the Postman collection passed 16 of 16 requests with real status codes (see `docs/evidence/CHECK-RESULTS.md`) |
| `TenantApplicationTests` (context load) | Run: context started, exit code 0 |
| Write-up, final evidence screenshots | Not done |

The service, controller, security and validation code was written by Member 1 with Claude and is merged into `develop` (PR #38; see `docs/AI_USE_DISCLOSURE.md`). The receipt snapshot feature in this branch has not yet been compiled or tested.

## What it uses

Java 17, Spring Boot 3.x, Maven, Spring Data JPA, Spring Security (HTTP Basic, BCrypt), Bean Validation, H2 in-memory database, and a plain HTML/CSS/JavaScript frontend served by Spring Boot.

## Quick start

1. Install Java 17 or newer, Maven (or use the project's Maven wrapper), and Git.
2. Clone the repository and open the folder in your IDE.
3. Run the app from the project folder: `mvn spring-boot:run`
4. Open `http://localhost:8080`.
5. Sign in with a demo account (below).

## Demo accounts (demo-only, created at startup)

| Username | Password | Role | Can delete? |
|---|---|---|---|
| `staff` | `staff123` | USER | No |
| `admin` | `admin123` | ADMIN | Yes |
| `Demo Tenant A` | `1A` | TENANT (unit 1A) | No |
| `Demo Tenant D` | `3B` | TENANT (unit 3B) | No |

A TENANT signs in with their **name** as the username and the seeded **room number** as the initial demo password. Tenants can change their own password to a passphrase of 15 to 72 characters. An admin can reset a tenant password by setting a temporary passphrase and giving it to the tenant privately. Tenants can only view and print receipt snapshots issued to their own name and room; they cannot create, edit or delete payment records. Room-number passwords are weak and suitable only for this localhost demo.

These are invented demo credentials for localhost only. Never reuse them anywhere real.

## Sample data and data loss

The database is H2 **in memory**. When you stop the app, **all data is lost**. On every start, the seeding code recreates the four demo accounts and a few invented sample records (labeled demo data). To reset, stop and start the app.

## API at a glance

Base path `/api/payment-records`. Filter: `?unitNumber=3B`.

| Method | Path | Success | Who |
|---|---|---|---|
| GET | `/api/payment-records` | 200 | USER, ADMIN; TENANT sees their issued snapshots |
| GET | `/api/payment-records/{id}` | 200 | USER, ADMIN; TENANT sees their snapshot |
| GET | `/api/payment-records/{id}/receipt` | 200 immutable receipt snapshot | USER, ADMIN, matching TENANT |
| PUT | `/api/me/password` | 204 | TENANT changes their own password |
| PUT | `/api/admin/tenant-password` | 204 | ADMIN resets a TENANT password |
| POST | `/api/payment-records` | 201 | USER, ADMIN |
| PUT | `/api/payment-records/{id}` | 200 | USER, ADMIN |
| DELETE | `/api/payment-records/{id}` | 204 | ADMIN only |

Every saved record gets a read-only receipt snapshot with a generated receipt number and issue time. Errors: 400 invalid input, 401 not logged in, 403 not allowed, 404 not found, 409 duplicate reference number. Write requests also need a valid CSRF token; see `docs/API_TESTING_GUIDE.md` section 4.

## Repository map

| Path | What it is |
|---|---|
| `CLAUDE.md` | Shared rules for everyone's Claude session |
| `PROJECT_SCOPE.md` | What the project is and is not, schedule |
| `PROJECT_ARCHITECTURE.md` | Layers, files, data model, design decisions |
| `GITHUB_WORKFLOW.md`, `CONTRIBUTING.md` | How we branch, review and merge |
| `CONTRIBUTION_TRACKER.md` | Evidence of each member's work |
| `member-guides/MEMBER-01.md` to `06.md` | One learning guide per member |
| `docs/` | Setup, API testing, endpoint docs, defense, requirements checklist, AI-use note |
| `docs/evidence/` | Screenshots and results of the ten checks (created when they are run) |
| `src/main/java/com/tenant/app/` | Backend code |
| `src/main/resources/static/` | Frontend files |
| `postman/` | API collection |

## Team

| Member | Role |
|---|---|
| Member 1 (project lead) | Frontend, integration, documentation, reviews |
| Member 2 | Entity, DTOs, repository |
| Member 3 | Service layer and business rule |
| Member 4 | REST controllers |
| Member 5 | Security |
| Member 6 | Validation, error handling, QA |

Real names are added here by Member 1.

## Known limitations

- No real payments (by design).
- Data is lost when the app stops (H2 in memory).
- Signing in again is needed after a page refresh, because credentials are kept in memory only.
- Demo only: not hardened for the internet. Run on localhost.

## AI use

The team uses Claude as a coding mentor. Each member must be able to explain and test what they submit. See `docs/AI_USE_DISCLOSURE.md`.

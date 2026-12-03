# AI_USE_DISCLOSURE.md

The SD1 guide allows AI help. AI use does not reduce the grade. What matters is that we can **explain** what we submit and that we **really tested** it. Full chat histories are not required. This note is submitted with the write-up.

**Status: partly template.** Sections marked "fill in" must be completed by each member with true information at the end. If you did not use AI for something, say so. Do not write that something was reviewed or tested unless it really was.

## 1. Tool used

- **Claude** (by Anthropic), used as a coding mentor, code generator, debugger and documentation assistant.
- **Codex** (OpenAI), used to change tenant record reads to current live records, provide a receipt-style print view with a short record-derived copy number, remove the snapshot table, update password management, and revise project documentation. `mvn test` passed in a fresh local Git worktree (12 tests); GitHub push/fresh clone is pending.

## 2. What Claude helped with (team level)

| Area | How Claude helped | Confirmed by |
|---|---|---|
| Project planning and scope check against the SD1 guide | Read the guide, Chapter 4 and the design prototype; proposed scope, architecture, roles and schedule | Member 1 (fill in date) |
| Documentation drafts | Wrote first drafts of README, `CLAUDE.md`, scope, architecture, GitHub workflow, tracker, six member guides, setup, testing, defense and checklist documents | Member 1 (fill in what was changed) |
| Backend code | Wrote the service (update, get, delete, duplicate rule), seeders, controller, security configuration, validation annotations and extra error handlers; extended Members 2, 3 and 6 files | Member 1 (ran the app; see section 4) |
| Frontend code | Wrote the Palette 2 HTML, CSS and JavaScript connected to the API | Member 1 (used it in the browser) |
| Tenant sign-in and due date (added after the first review) | Wrote the optional `dueDate`, the read-only TENANT role (name and room number sign-in, scoped to its own name and room), the frontend changes, tests and Postman requests | `mvn test` passed in a fresh local worktree; tenant browser checks remain pending |
| Tenant records and print view | Changed tenant reads to current records scoped by name and unit; added a print-only view labeled "Not an official receipt. Demo record only." | `mvn test` passed in a fresh local Git worktree; browser checks pending |
| Test ideas and Postman collection | Wrote the Mockito service tests and the Postman collection | Mockito tests run by Member 1 (6 passed); Postman collection not yet run |
| Debugging | Fixed a test race and a missing-file 401 (`/error` was not permitted) | Member 1 |

**Who wrote what (important for grading):** because of the deadline, Member 1 wrote the code for the Member 3, 4, 5 and 6 areas together with Claude, instead of those members. Members 4, 5 and 6 have not yet written code of their own. This is stated openly here and in `CONTRIBUTION_TRACKER.md`. Each member must still be able to explain the part they are credited with; credit in the final write-up must match what each person really did and can defend.

Member 1 should add the Codex-assisted tenant-read, print-view and password changes to their individual note and review/explain them before submission.

Honest note: the planning and documentation drafts were produced by Claude and have **not** been run or verified as code. Anything that says "unverified" in those documents (for example the CSRF token method) was only confirmed if the later sections of this file say so.

## 3. How we reviewed AI output

Every member follows the same process:

1. Read the generated code and ask Claude to explain every unclear line.
2. Check it against Chapter 4 and `CLAUDE.md` (layers, DTOs, constructor injection, `jakarta` imports).
3. Compile and **run** it.
4. Test it with the steps in the member guide (Postman, `mvn test`, or the browser) and record the **real** result.
5. Have another member review the pull request.
6. Explain the code aloud to the team before submitting.

## 4. How we tested it

On 2026-11-30 Member 1 ran the app from IntelliJ (Java 26 runtime, Spring Boot 3.5.15) and tested in the browser: sign-in as `staff` and `admin`, list, filter by unit, create (CSRF header accepted), duplicate reference on create and update (message shown), update keeping its own reference, validation messages, 404 message, USER delete refused with 403, ADMIN delete, wrong password. `PaymentRecordServiceTest`: 6 tests passed. Not yet run: the Postman collection, `TenantApplicationTests`, a read of the raw status codes in the Network tab. Details: `docs/evidence/CHECK-RESULTS.md`. Earlier examples: manual checks in Postman recorded in `docs/evidence/CHECK-RESULTS.md`; unit tests run with `mvn test` (give the real counts); frontend checks at about 375px and 1280px. Do not list a test unless it was actually run.

## 5. Per-member AI-use notes (each member fills in their own row)

| Member | Parts Claude assisted | What I changed or corrected in Claude's suggestions | How I tested it | I can explain it (yes/no) |
|---|---|---|---|---|
| 1 | Frontend; service, controller, security, validation (with Claude); docs | Fixed a test timing race; added `/error` to permitted paths after a 401 on a missing favicon | Ran app and browser checks; 6 unit tests | (Member 1 to fill in honestly) |
| 2 | | | | |
| 3 | | | | |
| 4 | | | | |
| 5 | | | | |
| 6 | | | | |

Examples of useful "changed or corrected" notes (only if they really happened): "Claude used `javax.persistence`; I changed it to `jakarta.persistence`", "Claude used `existsByReferenceNumber` on update; I changed it so a record may keep its own reference", "A test failed with a 403; the CSRF token was missing, so I added the header".

## 6. Rules we follow

- We do not submit code we cannot explain.
- We do not present generated results as tests we ran.
- We do not store real passwords, personal data or API keys in prompts, code or files. Demo data only.
- We note when something was only generated and not yet run.
- If AI was not used for a part, we say so.

## 7. Team statement (fill in at the end)

(Short paragraph, written by the team, describing in their own words how AI was used and what they learned.)

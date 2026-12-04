# Screenlog — Test Plan

| | |
|---|---|
| **Product** | Screenlog, a web app for logging, rating and reviewing movies and TV shows |
| **Version under test** | `main` (continuously released: every merge is deployed to production) |
| **Test basis** | [`spec.md`](../../spec.md), the product specification and its acceptance criteria |
| **Author / QA owner** | Sahib Rzazade |
| **Related documents** | [Test cases](./test-cases/) · [Bug report template](../../.github/ISSUE_TEMPLATE/bug_report.yml) |

## 1. Introduction

This plan describes how Screenlog's quality is assessed: what is tested and what is
not, the approach and techniques used, the environments, the criteria for starting
and finishing a test cycle and for releasing, how defects are handled, and how results
are reported.

Screenlog is released continuously. There is no release branch or release date: a
change merged to `main` reaches users within minutes. Testing is therefore organised
around **each change** (a pull request) rather than around a release schedule, with a
regression and smoke strategy protecting what already works.

## 2. Test items

- The Screenlog web application, in desktop and mobile browsers.
- Its data access rules (who may read or change which data), which are enforced by the
  database and can be exercised without the UI.

The third-party services Screenlog depends on (TMDB for title data, Supabase for
authentication and storage, Google for sign-in, Vercel for hosting) are not test items
themselves; Screenlog's behaviour when they fail is.

## 3. Features to be tested

Grouped into the areas the test cases are organised by. Each area traces back to
sections of the spec.

| ID | Area | Spec sections |
|---|---|---|
| `AUTH` | Sign up, log in, log out, choose and change username, change password, Google sign-in | Objective, Success Criteria, Feature 8 |
| `SRCH` | Search for titles, actors and members; movie, show, season and actor pages | Success Criteria, Person pages |
| `LOG` | Log, rate, review, edit and delete movies, shows and seasons; show status; rewatches | Success Criteria, Show status, Rewatches |
| `DIARY` | Diary timeline | Diary timeline |
| `WATCH` | Watchlist: add, remove, filter, public watchlists | Success Criteria, Public watchlists, Watchlist type filter |
| `PROF` | Private dashboard, public profiles, showcase, stats, copy profile link | Feature 8, Feature 9, Stats page, Copy profile link |
| `SOC` | Follow, activity feed, discover, review likes, friends who watched | Discover/Follow/Activity feed, Review likes, Friends who watched |
| `LIST` | Custom lists: create, edit, add titles, reorder, delete | Custom lists, Showcase save recovery |
| `ACC` | Access control: guests and other users cannot see private pages or change someone's data | Boundaries, RLS notes |

## 4. Features not to be tested

| Item | Reason |
|---|---|
| Accuracy of TMDB data (titles, posters, cast) | Owned by TMDB. Screenlog displays it as received |
| Availability of Supabase, Vercel, TMDB, Google | Third-party services. Only Screenlog's handling of their failure is tested |
| Load, stress and scalability | No traffic target for this project. Obvious slowness found during testing is still reported |
| Features outside the spec | Episode-level logging, notifications, account deletion and export, CSV import are not built |

## 5. Approach

### 5.1 Test types

| Type | Applied to |
|---|---|
| **Functional** | Every feature in section 3, against the spec's acceptance criteria |
| **Negative** | Invalid input, missing input, actions the user is not allowed to take |
| **Access control** | Every page and action as three actors: a guest, the owner, and another signed-in user |
| **Compatibility** | Supported browsers and screen sizes (section 6.2) |
| **Usability and accessibility (basic)** | Keyboard operation, visible focus, readable error messages, touch targets on mobile |
| **Regression** | Previously working behaviour, after every change |
| **Smoke** | A short check that the app is up and its critical paths work, after every release |
| **Exploratory** | Time-boxed sessions on new or recently changed features, to find what scripted cases miss |

### 5.2 Test design techniques

Test cases are designed from the spec with black-box techniques, so they can be run
by someone who has never seen the code.

| Technique | Example in Screenlog |
|---|---|
| **Equivalence partitioning** | Username: valid (letters, digits, `_`) vs invalid characters (space, `!`, non-Latin letters) |
| **Boundary value analysis** | Username length 2 / 3 / 20 / 21 characters · Rating 0.5 and 5, and the invalid 0 and 5.5 · Review 2000 / 2001 characters · List of 99 / 100 / 101 titles · Top 4 with 4 and a 5th pick |
| **State transition** | Show status: not logged → completed ↔ dropped · Watch count of a movie: 0 → 1 → 2+ (rewatch UI appears) |
| **Decision table** | Who can like a review: guest / review author / other user × review has text / rating only |
| **Error guessing** | Double-clicking Save, going offline mid-save, browser back after logout, very long titles |

Where the spec does not state a limit (for example the exact username length), the
case documents the behaviour the app shows and flags it as *to confirm against the
spec*.

### 5.3 Levels and automation

Testing combines automated suites with manual test cases. Automation covers what must
be checked on every change; manual testing covers what automation does not yet reach
and everything that needs human judgement, such as layout and visual quality.

| Level | What it verifies | Execution |
|---|---|---|
| **Component** | Individual parts (validation, calculations, UI components) in isolation | Automated, every pull request |
| **Data access** | Owners can change their data; guests and other users cannot | Automated against a local database, every pull request |
| **System (end-to-end)** | Critical user journeys through the real UI | Automated in Chromium, every pull request; manual for the rest |
| **Acceptance** | Each feature meets the spec's acceptance criteria | Manual, using the test cases |

Each test case records its automation status (`automated: e2e`, `automated: data
access`, or `manual`). Manual cases for critical flows are the first candidates for
automation.

### 5.4 Regression strategy

- **Every pull request:** the automated suites run in full and must pass before the
  change can be merged. The repository enforces this.
- **Changes to the UI:** the manual test cases of the affected area are run on the
  pull request's preview deployment, on desktop and at a mobile width.
- **Changes to data rules or the database:** the area's access control cases are run.
- **Larger changes or before a portfolio demo:** the full manual regression set
  (all cases marked priority High).

### 5.5 Smoke test (after every release)

In production, with the test account:

1. The home page loads for a guest.
2. Log in.
3. Search for a title and open its page.
4. Log it with a rating, see it in the diary, delete it.
5. Log out.

A failed smoke test is reported as `severity: critical`.

## 6. Test environment

### 6.1 Environments

| Environment | Data | Used for |
|---|---|---|
| **Local** | Local database, created from scratch | Writing and running tests during development |
| **CI** | A fresh database for every run | Automated suites on every pull request |
| **Preview** | Production database | Manual testing of a pull request before it is merged |
| **Production** | Production database | Smoke test after release |

Automated suites never run against production; they refuse to start unless pointed at
a local database. Manual testing on preview or production uses dedicated test accounts
only and cleans up the data it creates.

### 6.2 Browsers and devices

| | Desktop | Mobile |
|---|---|---|
| **Automated** | Chromium | — |
| **Manual** | Chrome, Firefox, Safari (latest) | Safari on iOS, Chrome on Android (or browser device emulation) |

Planned: Firefox, WebKit and mobile viewports in the automated end-to-end suite. This
table is updated when they are added.

### 6.3 Test data and accounts

| Account | Purpose |
|---|---|
| **Tester A** (email/password) | Main account for functional cases |
| **Tester B** (email/password) | The "other user" in access control and social cases |
| **Tester G** (Google only) | Cases that differ for Google accounts (password settings) |
| **Guest** | A private browser window, signed out |

Stable, well-known titles are used so results are repeatable: *The Matrix* (movie),
*Fight Club* (movie), *Breaking Bad* (show, season 1).

## 7. Entry and exit criteria

### 7.1 Entry: a change is ready for testing when

- The pull request describes what changed and which feature it affects.
- Its preview deployment is available.
- The automated suites have finished (pass or fail).

### 7.2 Exit: testing of a change is complete when

- All automated suites pass.
- The selected manual cases (section 5.4) have been executed and their results
  recorded.
- Every failure has been reported as a defect or explained.

### 7.3 Release criteria: a change may be merged when

- The exit criteria are met.
- No open defect of severity **Critical** or **High** is caused by the change.
- A change that includes a database migration has it applied to production
  immediately after the merge, confirmed by the smoke test (section 5.5).
- Defects of lower severity are reported and accepted, not ignored.

### 7.4 Suspension and resumption

Testing of a change is suspended when a blocking defect prevents the remaining cases
from running (for example, login is broken, or the preview does not deploy). It
resumes when a fix is available, starting with a re-test of the blocking defect.

## 8. Defect management

Defects are reported as GitHub issues with the bug report template. Each defect gets
one severity and one priority label.

### 8.1 Severity: impact on the user

| Label | Definition | Example |
|---|---|---|
| `severity: critical` | Data loss, security or privacy breach, or the app cannot be used | Another user's log can be edited; nobody can log in |
| `severity: high` | A core feature is broken and there is no workaround | Saving a rating fails; the diary does not load |
| `severity: medium` | A feature misbehaves but a workaround exists | Sorting is wrong; a filter ignores one media type |
| `severity: low` | Cosmetic or minor | Misaligned poster; typo; missing hover state |

### 8.2 Priority: order of fixing

| Label | Definition |
|---|---|
| `priority: p0` | Fix immediately, before any other work |
| `priority: p1` | Fix in the current or next planned task |
| `priority: p2` | Fix when convenient |

Severity and priority are independent: a low-severity typo on the landing page can be
`p1`, a medium-severity bug on a rarely used page can be `p2`.

### 8.3 Defect lifecycle

```
New → Confirmed → In progress → Fixed (in a pull request, "Fixes #n") → Verified → Closed
                ↘ Won't fix / Duplicate / Cannot reproduce → Closed
```

A defect is closed only after it has been **verified** in the environment where it was
found. When a defect can be reproduced by an automated test, a regression test is
added together with the fix.

## 9. Test deliverables

| Deliverable | Location |
|---|---|
| Test plan (this document) | `docs/qa/test-plan.md` |
| Test cases, grouped by area, with traceability to the spec | `docs/qa/test-cases/` |
| Bug report template and severity/priority labels | GitHub issues |
| Automated test results | CI checks on each pull request |
| Test summary report | Per test cycle, see section 10 |

## 10. Metrics and reporting

After a test cycle (a larger change, or a full regression), a short test summary report
is written, covering:

- Cases planned / executed / passed / failed / blocked, per area.
- Defects found, by severity, and how many are still open.
- Requirements coverage: spec sections with at least one passing case.
- Notable risks or areas that need more testing.

## 11. Risks

These are failures that *could* happen, ranked by how likely they are and how much
harm they would do. They decide where testing effort goes (risk-based testing). They
are not known defects: those are tracked as GitHub issues.

### 11.1 Product risks

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| A new table or changed access rule lets a user read or change another user's data | Low | Critical | Access control cases for every area; automated data access suite on every change |
| A UI change breaks the layout in Firefox, Safari or on mobile | Medium | Medium | Manual compatibility checks on UI changes; automated browsers planned |
| A database change is merged but not applied to production | Low | High | Release criterion: migrations applied right after merge (7.3); smoke test after release (5.5) |
| TMDB returns an error or an unknown title, and a page breaks or misleads | Medium | Medium | Cases for unknown titles and titles TMDB cannot resolve (TC-SRCH-009, TC-DIARY-007). One instance reported: issue #73 |

### 11.2 Project risks

| Risk | Mitigation |
|---|---|
| One person develops and tests, so the same blind spots appear in both | Cases are written from the spec, not the code; automated checks gate every merge |
| Live TMDB data makes automated runs flaky | Known titles; failures are investigated, not re-run until green |
| Continuous release leaves no dedicated test window | Testing is tied to each pull request; release criteria are enforced before merge |

## 12. Roles and responsibilities

| Role | Responsibility |
|---|---|
| **QA owner** | Maintains this plan and the test cases, executes manual testing, reports and verifies defects, writes test summary reports |
| **Developer** | Fixes defects, keeps the automated suites passing |

In this project both roles are held by the same person, which is the main reason the
plan relies on written cases and enforced automated checks.

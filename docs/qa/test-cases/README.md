# Test Cases

Black-box test cases for Screenlog's core flows, derived from the acceptance criteria
in [`spec.md`](../../../spec.md). They are written to be executed by someone who has
not seen the code. See the [test plan](../test-plan.md) for the approach, environments
and accounts.

## Suites

| ID | Suite | Cases | File |
|---|---|---|---|
| `AUTH` | Authentication and account | 12 | [auth.md](./auth.md) |
| `SRCH` | Search and title pages | 9 | [search-and-titles.md](./search-and-titles.md) |
| `LOG` | Logging, ratings and reviews | 14 | [logging.md](./logging.md) |
| `DIARY` | Diary timeline | 7 | [diary.md](./diary.md) |
| `WATCH` | Watchlist | 7 | [watchlist.md](./watchlist.md) |
| `PROF` | Profiles, showcase and stats | 10 | [profiles.md](./profiles.md) |
| `SOC` | Follows, activity feed and review likes | 11 | [social.md](./social.md) |
| `LIST` | Custom lists | 9 | [lists.md](./lists.md) |
| `ACC` | Access control | 8 | [access-control.md](./access-control.md) |
| | **Total** | **87** | |

## Case format

```
### TC-<SUITE>-<NNN> · <What is verified, as an outcome>

Priority · Type · Automated · Spec

Preconditions: the state the system and tester must be in before step 1.

| # | Step | Expected result |
|---|---|---|
| 1 | One action | What the tester must observe |
```

- **ID** is stable: a case keeps its ID when edited. A removed case's ID is not reused.
- **Steps** are single actions. **Expected results** are observable, so pass or fail
  is not a matter of opinion.
- **Test data** in steps (titles, usernames) uses the accounts and titles from the
  test plan, section 6.3.

### Priority

| Priority | Meaning | Run |
|---|---|---|
| **High** | Core flow or security: a failure blocks users or exposes data | Every regression and every change to the area |
| **Medium** | Important behaviour with a workaround if it fails | Changes to the area |
| **Low** | Edge cases, cosmetic or rarely used behaviour | Full regression |

### Type

`Functional` · `Negative` · `Boundary` · `Access control` · `Compatibility` ·
`Accessibility`

### Automated

| Value | Meaning |
|---|---|
| `e2e` | Covered by an end-to-end test (test name given) |
| `data access` | The rule is covered by the database security suite. The UI part is still manual |
| `partial` | Some steps are automated (stated which) |
| `manual` | Not automated |

## Execution record

Results are recorded per test cycle in a test summary report, not in these files:

| Status | Meaning |
|---|---|
| **Pass** | Every expected result was observed |
| **Fail** | An expected result was not observed: a defect is reported and linked |
| **Blocked** | The case could not be run (state the blocking defect or reason) |
| **Not run** | Out of this cycle's scope |

## Traceability

Every spec section in scope maps to at least one case.

| Spec section | Cases |
|---|---|
| Objective, Success Criteria | AUTH-001–006, SRCH-001–004, LOG-001–006, DIARY-001, WATCH-001–002, ACC-001, ACC-003 |
| Feature 8: showcase, change password | AUTH-009–012, PROF-004–006 |
| Feature 9: public profiles | PROF-001–003, ACC-002 |
| Discover, Follow, Activity feed | SOC-001–006 |
| Public watchlists, Watchlist type filter | WATCH-003–007 |
| Copy profile link | PROF-007 |
| Show status: completed / dropped | LOG-007–009 |
| Stats page | PROF-008–010 |
| Review likes | SOC-007–011, ACC-006 |
| Friends who watched | SRCH-007–008 |
| Custom lists | LIST-001–009, ACC-005 |
| Diary timeline | DIARY-001–007 |
| Rewatches | LOG-010–013 |
| Showcase save recovery | PROF-006, LIST-009 |
| Person pages | SRCH-005–006 |
| Boundaries (RLS, private data) | ACC-001–008 |
| Not in the spec (behaviour to confirm) | AUTH-007, LOG-004, LOG-014, SRCH-009 |

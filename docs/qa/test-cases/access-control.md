# ACC · Access control

Who may see which pages and change which data, checked as three actors: a **guest**
(signed out), the **owner**, and **another signed-in user**. The data rules are also
covered by the automated database security suite; these cases check what the user
sees in the app.

---

### TC-ACC-001 · Private pages send a guest to the login page

**Priority** High · **Type** Access control · **Automated** partial (e2e `visiting a protected route while logged out redirects to /login`) · **Spec** Success Criteria

**Preconditions:** Signed out.

| # | Step | Expected result |
|---|---|---|
| 1 | Open `/diary` | Lands on `/login` |
| 2 | Open `/profile` | Lands on `/login` |
| 3 | Open `/settings` | Lands on `/login` |
| 4 | Open `/choose-username` | Lands on `/login` |

---

### TC-ACC-002 · Public pages open for a guest without signing in

**Priority** High · **Type** Access control · **Automated** manual · **Spec** Feature 9, Public watchlists, Stats page, Custom lists, Review likes, Person pages

**Preconditions:** Signed out. Tester A has logs, a list and liked reviews.

| # | Step | Expected result |
|---|---|---|
| 1 | Open `/`, `/discover`, `/search` | Each opens |
| 2 | Open `/movie/603`, `/tv/1396`, `/tv/1396/season/1`, an `/actor/<id>` page | Each opens |
| 3 | Open `/user/<Tester A>` and its `/films`, `/shows`, `/watchlist`, `/lists`, a list, `/stats`, `/likes` | Each opens, read-only. None redirects to `/login` |

---

### TC-ACC-003 · A signed-in user without a username can only reach the username page

**Priority** High · **Type** Access control · **Automated** e2e (`gates a user without a username to /choose-username, and setting one unlocks the app`) · **Spec** Success Criteria

**Preconditions:** Signed in as an account that has no username yet (new Google sign-in).

| # | Step | Expected result |
|---|---|---|
| 1 | Open `/`, `/diary`, `/settings` in turn | Each lands on `/choose-username` |
| 2 | Choose a username | All pages open normally |

---

### TC-ACC-004 · Another user's logs and reviews are read-only

**Priority** High · **Type** Access control · **Automated** data access (editing, deleting or creating someone's log is blocked) · **Spec** Boundaries

**Preconditions:** Tester B has reviewed *The Matrix*. Signed in as Tester A, who has not logged it.

| # | Step | Expected result |
|---|---|---|
| 1 | Open `/movie/603` | Tester A's own log card is empty. Tester B's review has no edit or delete controls |
| 2 | Open `/user/<Tester B>` | No edit controls for Tester B's logs, showcase or watchlist |

---

### TC-ACC-005 · Visitors see someone's lists without edit controls

**Priority** High · **Type** Access control · **Automated** data access (writes to someone's list or items are blocked) · **Spec** Custom lists

**Preconditions:** Tester A has a list with titles.

| # | Step | Expected result |
|---|---|---|
| 1 | As a guest, open the list | Titles and order are shown. No edit, delete, remove, add or reorder controls |
| 2 | As Tester B, open the list | Same: read-only |
| 3 | Open the list's URL under a different username (`/user/<Tester B>/lists/<Tester A's list id>`) | 404 page |
| 4 | Open `/user/<Tester A>/lists/<random id>` | 404 page |

---

### TC-ACC-006 · A user cannot like their own review or a rating without a review

**Priority** Medium · **Type** Access control · **Automated** data access · **Spec** Review likes

**Preconditions:** Tester A has reviewed *The Matrix*. Tester B has a rating-only log of it.

| # | Step | Expected result |
|---|---|---|
| 1 | As Tester A, open `/movie/603` | Tester A's own review shows a like count but no clickable heart |
| 2 | Look for Tester B's rating-only log in the Reviews section | It is not listed in Reviews |

---

### TC-ACC-007 · Public profiles never expose private account data

**Priority** High · **Type** Access control · **Automated** data access (guests can read only the public profile columns) · **Spec** Boundaries, Feature 9

**Preconditions:** Signed out.

| # | Step | Expected result |
|---|---|---|
| 1 | Open `/user/<Tester A>` and view the page source | Username, avatar and showcase only. No email address, sign-up date or other account data |
| 2 | Open the browser's network panel and reload | No response contains Tester A's email address |

---

### TC-ACC-008 · After logging out, private data is not shown again

**Priority** Medium · **Type** Access control (error guessing) · **Automated** manual · **Spec** Boundaries

**Preconditions:** Signed in as Tester A, `/diary` open.

| # | Step | Expected result |
|---|---|---|
| 1 | Log out | Signed out |
| 2 | Press the browser's Back button | Tester A's diary is not displayed with live data; reloading lands on `/login` |
| 3 | Open `/settings` | Lands on `/login` |

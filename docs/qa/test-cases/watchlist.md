# WATCH · Watchlist

Adding and removing titles, the public watchlist page and its type filter.
Routes: `/watchlist`, `/user/[username]/watchlist`.

---

### TC-WATCH-001 · A user can add a movie to their watchlist and remove it

**Priority** High · **Type** Functional · **Automated** e2e (`adds and removes a movie from the watchlist end-to-end`) · **Spec** Success Criteria

**Preconditions:** Signed in as Tester A; *Fight Club* is not on the watchlist.

| # | Step | Expected result |
|---|---|---|
| 1 | Open `/movie/550`, click **Add to watchlist** | The button shows the title is on the watchlist |
| 2 | Open the watchlist | *Fight Club* is listed first (newest added) |
| 3 | Remove it from the watchlist | It disappears from the list and the button on `/movie/550` is back to **Add to watchlist** |

---

### TC-WATCH-002 · A user can add a show to their watchlist

**Priority** Medium · **Type** Functional · **Automated** manual · **Spec** Success Criteria

**Preconditions:** Signed in as Tester A; *Breaking Bad* not on the watchlist.

| # | Step | Expected result |
|---|---|---|
| 1 | Open `/tv/1396`, click **Add to watchlist** | Added |
| 2 | Open the watchlist | *Breaking Bad* is listed and marked as a show |

---

### TC-WATCH-003 · The old watchlist link leads to the user's public watchlist

**Priority** Medium · **Type** Functional · **Automated** manual · **Spec** Public watchlists on profiles

**Preconditions:** Signed in as Tester A.

| # | Step | Expected result |
|---|---|---|
| 1 | Open `/watchlist` | The browser lands on `/user/<Tester A>/watchlist` |

---

### TC-WATCH-004 · Visitors see someone's watchlist read-only; the owner can remove items

**Priority** High · **Type** Access control · **Automated** data access (writes blocked for non-owners) · **Spec** Public watchlists on profiles

**Preconditions:** Tester A's watchlist has at least one title.

| # | Step | Expected result |
|---|---|---|
| 1 | As a guest, open `/user/<Tester A>` | A Watchlist section shows up to 4 titles and **See all** |
| 2 | Click **See all** | The full watchlist; no remove controls |
| 3 | Sign in as Tester B and open the same page | No remove controls |
| 4 | Sign in as Tester A and open it | Remove controls are shown and work |
| 5 | Open `/user/no-such-user-xyz/watchlist` | 404 page |

---

### TC-WATCH-005 · The type filter shows only movies or only shows

**Priority** Medium · **Type** Functional · **Automated** manual · **Spec** Watchlist type filter

**Preconditions:** Tester A's watchlist has at least one movie and one show.

| # | Step | Expected result |
|---|---|---|
| 1 | Open `/user/<Tester A>/watchlist` | **All**, **Movies**, **Shows** links next to the title; **All** is marked active |
| 2 | Click **Movies** | URL gains `?type=movie`; only movies, newest added first |
| 3 | Click **Shows** | URL is `?type=tv`; only shows |
| 4 | Click **All** | No `type` parameter; everything |
| 5 | Open `?type=banana` | Behaves as **All** |

---

### TC-WATCH-006 · An empty filter shows its own message; an empty watchlist hides the filter

**Priority** Low · **Type** Functional · **Automated** manual · **Spec** Watchlist type filter

**Preconditions:** Tester A's watchlist has movies but no shows. Tester B's watchlist is empty.

| # | Step | Expected result |
|---|---|---|
| 1 | As Tester B, open Tester A's watchlist with **Shows** | **No shows on the watchlist yet.** |
| 2 | As Tester A, open the same filter | **No shows on your watchlist yet.** |
| 3 | Open Tester B's watchlist | The empty watchlist message; the filter links are hidden |

---

### TC-WATCH-007 · The owner can remove items while a filter is active

**Priority** Low · **Type** Functional · **Automated** manual · **Spec** Watchlist type filter

**Preconditions:** Signed in as Tester A, watchlist with 2 movies and 1 show.

| # | Step | Expected result |
|---|---|---|
| 1 | Select **Movies**, remove one movie | It disappears; one movie remains |
| 2 | Switch to **All** | One movie and one show; the removed movie is not shown |

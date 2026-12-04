# DIARY · Diary timeline

The private, chronological list of everything the signed-in user has logged.
Route: `/diary`.

---

### TC-DIARY-001 · The diary lists movies, shows and seasons together, newest watch first

**Priority** High · **Type** Functional · **Automated** e2e (`shows logged movies and seasons in the diary timeline under their month`, `orders diary entries newest first across movies, shows and seasons`) · **Spec** Success Criteria, Diary timeline

**Preconditions:** Tester A has logged a movie (this month), a season (this month, earlier day) and a show (last month).

| # | Step | Expected result |
|---|---|---|
| 1 | Open `/diary` | One list, grouped under month headings, newest month first |
| 2 | Look at this month | The movie is above the season (newer watch date first) |
| 3 | Look at last month | The show appears under its own month heading |
| 4 | Look at the header | It shows the total number of entries; there is no grid/list toggle |

---

### TC-DIARY-002 · Each row shows the right details and links to the right page

**Priority** Medium · **Type** Functional · **Automated** manual · **Spec** Diary timeline

**Preconditions:** Tester A has, on the same day: a rated movie with a review, an unrated season. And a dropped show on another day.

| # | Step | Expected result |
|---|---|---|
| 1 | Find the day with two entries | Day and weekday appear on the first row of that day only |
| 2 | Look at the movie row | Poster, title, type line, rating stars and a review icon |
| 3 | Look at the season row | **Watched** instead of stars; no review icon |
| 4 | Look at the dropped show row | A **Dropped** badge |
| 5 | Click the season row | The season's page opens (not the show page) |

---

### TC-DIARY-003 · Show more loads the next 50 entries without duplicates or gaps

**Priority** Medium · **Type** Boundary · **Automated** manual · **Spec** Diary timeline

**Preconditions:** Tester A has 51 or more logs, with at least one month spanning entries 50 and 51.

| # | Step | Expected result |
|---|---|---|
| 1 | Open `/diary` and count the rows | Exactly 50 rows and a **Show more** button |
| 2 | Click **Show more** | The next entries are appended. The month split across pages continues under one heading, not a repeated one |
| 3 | Compare with the full list of logs | No entry appears twice and none is missing |
| 4 | With exactly 50 logs, open `/diary` | 50 rows and no **Show more** button |

---

### TC-DIARY-004 · A failed Show more keeps the button and shows an error

**Priority** Low · **Type** Negative · **Automated** manual · **Spec** Diary timeline

**Preconditions:** Tester A has more than 50 logs; `/diary` is open.

| # | Step | Expected result |
|---|---|---|
| 1 | Switch the browser offline (devtools → Network → Offline) | — |
| 2 | Click **Show more** | An error is shown; already loaded rows stay; the button remains |
| 3 | Go back online and click **Show more** | The next entries load |

---

### TC-DIARY-005 · A guest opening the diary is sent to the login page

**Priority** High · **Type** Access control · **Automated** partial (e2e `visiting a protected route while logged out redirects to /login`) · **Spec** Diary timeline

**Preconditions:** Signed out.

| # | Step | Expected result |
|---|---|---|
| 1 | Open `/diary` | The browser lands on `/login` |

---

### TC-DIARY-006 · Month headings stay visible while scrolling, and the page fits a phone

**Priority** Low · **Type** Compatibility · **Automated** manual · **Spec** Diary timeline

**Preconditions:** Tester A has entries in several months. Browser width 375 px.

| # | Step | Expected result |
|---|---|---|
| 1 | Scroll down through a month | The month heading sticks below the navbar |
| 2 | Look for horizontal scrolling | None; all row content fits |
| 3 | Tab through the rows | Each row receives a visible focus outline |

---

### TC-DIARY-007 · A title TMDB cannot resolve is skipped without breaking the diary

**Priority** Medium · **Type** Negative · **Automated** manual · **Spec** Diary timeline

**Preconditions:** Tester A has several logs, plus one log pointing at a TMDB id that does not exist (prepared directly in a local database, since the app cannot create one).

| # | Step | Expected result |
|---|---|---|
| 1 | Open `/diary` | The page loads. Every valid log is listed; the unresolvable one is not shown |
| 2 | Use **Show more** (if present) and click a few rows | Everything works; no error message replaces the list |

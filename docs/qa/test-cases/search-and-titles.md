# SRCH · Search and title pages

Searching for titles, actors and members; movie, show, season and actor pages; the
Friends who watched section. Routes: `/search`, `/movie/[id]`, `/tv/[id]`,
`/tv/[id]/season/[n]`, `/actor/[id]`.

---

### TC-SRCH-001 · Searching finds both movies and shows

**Priority** High · **Type** Functional · **Automated** manual · **Spec** Success Criteria

**Preconditions:** Any state (guest or signed in).

| # | Step | Expected result |
|---|---|---|
| 1 | Open `/search`, make sure the **Titles** tab is selected | — |
| 2 | Search for `The Matrix` | Results include *The Matrix* (1999) with poster, title and year |
| 3 | Search for `Breaking Bad` | Results include the show *Breaking Bad*, marked as a show |
| 4 | Search for a nonsense string such as `qzxqzxqzx` | A no-results message is shown, not an error |

---

### TC-SRCH-002 · A movie page shows the movie's details, cast and reviews

**Priority** High · **Type** Functional · **Automated** partial (e2e `logs a movie end-to-end…` opens the page) · **Spec** Success Criteria

**Preconditions:** At least one user has reviewed *The Matrix*.

| # | Step | Expected result |
|---|---|---|
| 1 | From the search results, open *The Matrix* | `/movie/603` opens with poster, title, year, overview and cast |
| 2 | Scroll to **Reviews** | Reviews are listed with username, rating stars and text |
| 3 | Click a reviewer's username | That user's public profile opens |

---

### TC-SRCH-003 · A show page lists its seasons, and a season page opens

**Priority** High · **Type** Functional · **Automated** partial (e2e `rates two different seasons of the same show…`) · **Spec** Success Criteria

**Preconditions:** Any state.

| # | Step | Expected result |
|---|---|---|
| 1 | Open *Breaking Bad* | `/tv/1396` shows the show's details, cast and a list of seasons |
| 2 | Open Season 1 from the list | `/tv/1396/season/1` shows the season's details and its own log card and reviews |

---

### TC-SRCH-004 · A guest can read every user's rating and review on a title

**Priority** High · **Type** Functional · **Automated** e2e (`a logged-in user's review is publicly visible to a guest, and labeled You for the author`) · **Spec** Success Criteria

**Preconditions:** Tester A has logged *The Matrix* with a rating and review.

| # | Step | Expected result |
|---|---|---|
| 1 | In a private window (guest), open `/movie/603` | Tester A's review is shown with their username and rating |
| 2 | Sign in as Tester A and open the same page | The same review is labelled **You** |
| 3 | Sign in as Tester B and open the page | The review shows Tester A's username, not **You** |

---

### TC-SRCH-005 · Clicking a cast member opens their actor page

**Priority** Medium · **Type** Functional · **Automated** manual · **Spec** Person pages

**Preconditions:** Signed in as Tester A, who has logged *The Matrix*.

| # | Step | Expected result |
|---|---|---|
| 1 | On `/movie/603`, click *Keanu Reeves* in the cast | `/actor/<id>` opens with photo, name, birth details and biography |
| 2 | Look at **Known for** | Up to 8 of the actor's best-known titles |
| 3 | Look at the filmography | Every acting credit once, newest first; *The Matrix* carries a watched mark |
| 4 | Look at the watched counter | It shows how many of the credits Tester A has watched, with a percentage and progress bar |
| 5 | Open the same page as a guest | Only the title count is shown; no watched marks or progress |
| 6 | Open `/actor/999999999` | The not-found page is shown |

---

### TC-SRCH-006 · The search page finds actors and members, and old links still work

**Priority** Medium · **Type** Functional · **Automated** manual · **Spec** Person pages

**Preconditions:** Any state. Tester A's username is known.

| # | Step | Expected result |
|---|---|---|
| 1 | Open `/search` | Tabs **Titles**, **Actors**, **Members** |
| 2 | On **Actors**, search `Keanu` | Keanu Reeves appears; clicking opens their actor page |
| 3 | On **Members**, search Tester A's username | Tester A appears; clicking opens their profile |
| 4 | Open `/search?mode=cast` | The **Actors** tab is selected |
| 5 | Open `/search?mode=people` | The **Members** tab is selected |

---

### TC-SRCH-007 · Friends who watched shows only followed users who logged the title

**Priority** Medium · **Type** Functional · **Automated** manual · **Spec** Friends who watched

**Preconditions:** Tester A follows Tester B. Tester B has logged *The Matrix* with a rating. A third user Tester A does **not** follow has also logged it. Tester A has logged it too.

| # | Step | Expected result |
|---|---|---|
| 1 | Signed in as Tester A, open `/movie/603` | A Friends who watched section appears below Cast and above Reviews |
| 2 | Look at the tiles | Tester B appears with their rating stars. The unfollowed user and Tester A do not appear |
| 3 | Have Tester B add *Fight Club* only to their watchlist; open `/movie/550` as Tester A | Tester B does not appear for *Fight Club* |
| 4 | Have Tester B log a show as dropped; open that show as Tester A | Tester B appears with a **Dropped** badge |
| 5 | Open `/movie/603` as a guest | The section is not shown |

---

### TC-SRCH-008 · Friends who watched shows 8 tiles at most and lists the rest in a dialog

**Priority** Low · **Type** Boundary · **Automated** manual · **Spec** Friends who watched

**Preconditions:** Tester A follows at least 12 users who logged the same title. (Set up with test accounts.)

| # | Step | Expected result |
|---|---|---|
| 1 | With exactly 8 friends who logged the title, open its page | 8 tiles, no **+N** tile |
| 2 | With 12 friends, open the page | 7 tiles and a **+5** tile; the heading shows **12 friends** |
| 3 | Click **+5** | A dialog lists all 12 friends with full usernames and profile links, and no Follow buttons |
| 4 | Press Esc | The dialog closes |

---

### TC-SRCH-009 · An unknown or invalid title shows the not-found page

**Priority** Medium · **Type** Negative · **Automated** manual · **Spec** Not stated for title pages: *to confirm against the spec*. Matches the not-found behaviour the spec sets for person and profile pages

**Preconditions:** Any state.

| # | Step | Expected result |
|---|---|---|
| 1 | Open `/movie/999999999` | The not-found page. No error page, no blank page |
| 2 | Open `/tv/999999999` | The not-found page |
| 3 | Open `/tv/1396/season/999` | The not-found page |
| 4 | Open `/movie/abc` | The not-found page |
| 5 | From the not-found page, use the navbar | Navigation works normally |

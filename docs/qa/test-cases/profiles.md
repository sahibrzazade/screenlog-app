# PROF · Profiles, showcase and stats

The public profile, the private dashboard, the Top 4 and Currently watching showcase,
copying the profile link, and the stats page. Routes: `/user/[username]`,
`/user/[username]/films`, `/user/[username]/shows`, `/user/[username]/stats`,
`/profile`, `/settings`.

---

### TC-PROF-001 · Anyone can open a public profile with its counts, showcase and logs

**Priority** High · **Type** Functional · **Automated** manual · **Spec** Feature 9, Public watchlists on profiles

**Preconditions:** Tester A has logs, a showcase and watchlist items.

| # | Step | Expected result |
|---|---|---|
| 1 | As a guest, open `/user/<Tester A>` | Avatar and username |
| 2 | Look at the stats strip | Five counts: Films, Shows, Watchlist, Followers, Following |
| 3 | Look below | Currently watching, Top 4 movies, Top 4 shows, and grids of logged movies and shows with ratings |
| 4 | Click the **Films** count | `/user/<Tester A>/films` opens, paginated |
| 5 | Click a poster | That title's page opens |

---

### TC-PROF-002 · An unknown username shows a 404 page

**Priority** Medium · **Type** Negative · **Automated** manual · **Spec** Feature 9

**Preconditions:** None.

| # | Step | Expected result |
|---|---|---|
| 1 | Open `/user/no-such-user-xyz` | The 404 page |
| 2 | Open `/user/no-such-user-xyz/films`, `/shows`, `/stats` | The 404 page for each |

---

### TC-PROF-003 · The private dashboard shows each section, its empty state and See all

**Priority** Medium · **Type** Functional · **Automated** e2e (`shows logged data per section and an empty state for sections with nothing yet`, `shows a See all link once a section exceeds 4 items…`) · **Spec** Success Criteria

**Preconditions:** Signed in as a user with 5 logged movies and no shows.

| # | Step | Expected result |
|---|---|---|
| 1 | Open `/profile` | Sections for watchlist, diary and logs |
| 2 | Look at the Movies section | 4 movies and a **See all** link |
| 3 | Look at the Shows section | An empty-state message, not an empty grid |
| 4 | Click **See all** on Movies | The full list of 5 movies |

---

### TC-PROF-004 · A user can choose, reorder and remove their Top 4 movies and shows

**Priority** High · **Type** Functional · **Automated** manual · **Spec** Feature 8

**Preconditions:** Signed in as Tester A, on `/settings`, Top 4 movies empty.

| # | Step | Expected result |
|---|---|---|
| 1 | Click an empty **+** slot | A search box opens with focus |
| 2 | Search and pick a movie | It fills the first slot; the search closes |
| 3 | Fill all 4 slots | No empty slots remain; the search area disappears |
| 4 | Drag the 4th poster to the first position | The order changes |
| 5 | Reorder with the keyboard (Tab to a handle, arrow keys) | The order changes |
| 6 | Remove a poster with × | An empty **+** slot takes its place |
| 7 | Reload, then open `/user/<Tester A>` | The settings and the public profile show the same titles in the same order |
| 8 | Repeat steps 1–7 for Top 4 shows | Same results, independent of the movies |

---

### TC-PROF-005 · A title already in the Top 4 cannot be picked twice, and a 5th cannot be added

**Priority** Medium · **Type** Boundary · **Automated** manual · **Spec** Feature 8

**Preconditions:** Tester A has 3 movies in Top 4.

| # | Step | Expected result |
|---|---|---|
| 1 | Open the search and search for a title already picked | It is shown greyed out as already picked and cannot be selected |
| 2 | Pick a 4th movie | All 4 slots are full; no way to add a 5th remains |

---

### TC-PROF-006 · Currently watching can be set, changed and cleared, and a failed save is undone

**Priority** Medium · **Type** Functional, Negative · **Automated** manual · **Spec** Feature 8, Showcase save recovery

**Preconditions:** Signed in as Tester A, on `/settings`.

| # | Step | Expected result |
|---|---|---|
| 1 | Click the Currently watching **+** and pick a show | The slot shows it; search offers shows only |
| 2 | Replace it with another show, reload | The new show is kept |
| 3 | Clear it with × | The empty **+** slot is back |
| 4 | Go offline, pick a show | An error toast; the slot shows the previously saved state |
| 5 | Go offline, reorder the Top 4 | An error toast; the previous saved order is shown again, not an error page |

---

### TC-PROF-007 · Anyone can copy a profile's link

**Priority** Low · **Type** Functional · **Automated** manual · **Spec** Copy profile link

**Preconditions:** None.

| # | Step | Expected result |
|---|---|---|
| 1 | As a guest, open `/user/<Tester A>` and click the link icon next to the username | A **Link copied** toast |
| 2 | Paste into the address bar | The full URL of the profile, e.g. `https://…/user/<Tester A>` |
| 3 | Tab to the button | It has a visible focus outline and the accessible name **Copy profile link** |
| 4 | Repeat as Tester A (owner) and Tester B | The button is shown and works for both |

---

### TC-PROF-008 · The stats page opens for anyone and switches between years

**Priority** Medium · **Type** Functional · **Automated** manual · **Spec** Stats page

**Preconditions:** Tester A has logs in this year and last year.

| # | Step | Expected result |
|---|---|---|
| 1 | As a guest, click the **Stats** card on `/user/<Tester A>` | `/user/<Tester A>/stats` opens for the current year |
| 2 | Open the year selector | The current year, every year with a log, and **All time** |
| 3 | Choose last year | URL becomes `?year=<last year>`; all figures and charts update |
| 4 | Choose **All time** | URL `?year=all`; the activity chart has one bar per year |
| 5 | Open `?year=abc` | The current year is shown |

---

### TC-PROF-009 · Stats count films, shows and watch time by the spec's rules

**Priority** Medium · **Type** Functional · **Automated** manual · **Spec** Stats page

**Preconditions:** A fresh test account with, in the current year: 2 movie logs; 3 season logs and 1 completed show log of the same show; 1 dropped show with no season logs.

| # | Step | Expected result |
|---|---|---|
| 1 | Open the stats page | Films: 2. Shows: 2 (the show with 4 logs counts once, the dropped show once) |
| 2 | Check the hours | The dropped show adds 0 hours; the completed show counts all its aired episodes once |
| 3 | Check the watch time breakdown | Film and show time are shown separately as days, hours and minutes; zero units are left out |

---

### TC-PROF-010 · The charts show every month and rating, and an empty period has a message

**Priority** Low · **Type** Functional · **Automated** manual · **Spec** Stats page

**Preconditions:** Tester A has rated and unrated logs this year. A fresh test account with no logs.

| # | Step | Expected result |
|---|---|---|
| 1 | Look at the activity chart for this year | 12 monthly bars, including months with zero |
| 2 | Look at the rating chart | 10 bars from 0.5 to 5; unrated logs are not counted |
| 3 | Choose a year with no logs (a fresh account's current year) | An empty-state message instead of charts |
| 4 | At 375 px width | No horizontal scrolling |

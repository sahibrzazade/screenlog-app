# LOG · Logging, ratings and reviews

Logging movies, shows and seasons with a rating, review and date; show status;
rewatches. The log card and log modal live on the title pages.

---

### TC-LOG-001 · A user can log a movie with a rating, review and watch date

**Priority** High · **Type** Functional · **Automated** e2e (`logs a movie end-to-end and persists it in Supabase`) · **Spec** Success Criteria

**Preconditions:** Signed in as Tester A, who has not logged *The Matrix*.

| # | Step | Expected result |
|---|---|---|
| 1 | Open `/movie/603` and open the log modal | A form with rating stars, review and watched date |
| 2 | Choose 4.5 stars, write a review, set the date to yesterday | — |
| 3 | Click **Save** | The modal closes; the card shows 4.5 stars, the review and yesterday's date |
| 4 | Reload the page | The log is unchanged |
| 5 | Open `/diary` | *The Matrix* appears under yesterday's date |

---

### TC-LOG-002 · Ratings accept half-star steps from 0.5 to 5

**Priority** Medium · **Type** Boundary · **Automated** manual · **Spec** Success Criteria (rating 0.5–5)

**Preconditions:** Signed in as Tester A, log modal open on a movie.

| # | Step | Expected result |
|---|---|---|
| 1 | Select the lowest possible rating and save | The log shows 0.5 stars (half a star) |
| 2 | Edit and select the highest rating, save | The log shows 5 stars |
| 3 | Try to select a value below 0.5 or above 5, or between half steps | Not possible with the control |
| 4 | Save the log with no rating at all | The log is saved; the card shows **Watched** instead of stars |

---

### TC-LOG-003 · A watch date in the future is rejected

**Priority** Medium · **Type** Negative · **Automated** manual · **Spec** Success Criteria (watch date)

**Preconditions:** Signed in as Tester A, log modal open on a movie.

| # | Step | Expected result |
|---|---|---|
| 1 | Set the watched date to today and save | Saved |
| 2 | Edit and set the date to tomorrow, save | An error says the date can't be in the future; the log keeps today's date |

---

### TC-LOG-004 · Reviews up to the length limit are saved; longer ones are rejected

**Priority** Low · **Type** Boundary · **Automated** manual · **Spec** Not stated: *to confirm against the spec*. Observed limit: 2,000 characters

**Preconditions:** Signed in as Tester A, log modal open.

| # | Step | Expected result |
|---|---|---|
| 1 | Paste a 2,000-character review and save | Saved in full |
| 2 | Paste a 2,001-character review and save | Rejected with an error, or the field stops at 2,000. Record which |
| 3 | Enter a review of only spaces and save | Saved as no review (no review text or review icon appears) |

---

### TC-LOG-005 · A user can edit and delete their log

**Priority** High · **Type** Functional · **Automated** manual · **Spec** Success Criteria

**Preconditions:** Tester A has a log of *The Matrix* with rating and review.

| # | Step | Expected result |
|---|---|---|
| 1 | Open the log, change the rating to 3 and the review text, save | The card shows the new rating and review |
| 2 | Choose **Delete** | A confirmation (**Delete your rating and review?**) is shown |
| 3 | Cancel the confirmation | Nothing is deleted |
| 4 | Delete again and confirm | The log is removed from the card, the diary and the profile |

---

### TC-LOG-006 · A show and each of its seasons are rated independently

**Priority** High · **Type** Functional · **Automated** e2e (`rates two different seasons of the same show and confirms both persist independently`) · **Spec** Success Criteria

**Preconditions:** Signed in as Tester A, no logs of *Breaking Bad*.

| # | Step | Expected result |
|---|---|---|
| 1 | On Season 1, log a rating of 4 | Saved |
| 2 | On Season 2, log a rating of 5 | Saved |
| 3 | On the show page, log an overall rating of 4.5 | Saved |
| 4 | Reload all three pages | Season 1: 4, Season 2: 5, show: 4.5. None changed the others |

---

### TC-LOG-007 · Marking a show as completed creates a log in one click

**Priority** High · **Type** Functional · **Automated** manual · **Spec** Show status

**Preconditions:** Signed in as Tester A, no log of the show.

| # | Step | Expected result |
|---|---|---|
| 1 | Open the show page | The pill reads **Mark as completed** |
| 2 | Click it | The pill reads **Completed**; a log dated today exists |
| 3 | Click the pressed **Completed** pill | The bare log is removed; the pill reads **Mark as completed** |
| 4 | Open a movie page and a season page | Both still show the **Watched** button, not the show pill |

---

### TC-LOG-008 · A show can be marked dropped and switched back without losing data

**Priority** Medium · **Type** Functional (state transition) · **Automated** manual · **Spec** Show status

**Preconditions:** Tester A has a completed log of a show, with rating, review and date.

| # | Step | Expected result |
|---|---|---|
| 1 | Open the log modal, tick **I dropped this show** | The date label changes to **Date dropped** before saving |
| 2 | Save | The pill reads **Dropped** |
| 3 | Untick the box and save | The pill reads **Completed**; rating, review and date are unchanged |
| 4 | On a show with no log, open the modal, tick the box, save | The show is logged directly as **Dropped** |
| 5 | Check the diary and the profile | The dropped show carries a **Dropped** label; completed shows do not |

---

### TC-LOG-009 · Un-marking a show that has a rating or review is refused

**Priority** Medium · **Type** Negative · **Automated** manual · **Spec** Show status

**Preconditions:** Tester A has a completed show log with a rating.

| # | Step | Expected result |
|---|---|---|
| 1 | Click the pressed **Completed** pill | An inline error is shown; the log and its rating are kept |

---

### TC-LOG-010 · Logging a movie again records a separate rewatch

**Priority** High · **Type** Functional · **Automated** manual · **Spec** Rewatches

**Preconditions:** Tester A has one log of *The Matrix* (rating 4, last month).

| # | Step | Expected result |
|---|---|---|
| 1 | On `/movie/603`, click **Log again** | An empty log form; **I've watched this before** is ticked |
| 2 | Set rating 5 and today's date, save | The card shows the new watch (5 stars, today) |
| 3 | Open **Watched N times** | Both watches are listed with their own dates and ratings |
| 4 | Check the profile and the actor page | *The Matrix* appears once, with the latest rating (5) |

---

### TC-LOG-011 · Editing or deleting one watch leaves the other watches unchanged

**Priority** High · **Type** Functional · **Automated** manual · **Spec** Rewatches

**Preconditions:** Tester A has two watches of *The Matrix* (TC-LOG-010).

| # | Step | Expected result |
|---|---|---|
| 1 | In **Watched N times**, edit the older watch's rating to 2 | Only the older watch changes; the card still shows 5 |
| 2 | Delete the newer watch (**Delete this watch?** → confirm) | The card now shows the older watch (2 stars) |
| 3 | Check the diary | Only the remaining watch is listed |

---

### TC-LOG-012 · A repeat watch can be saved as a first watch

**Priority** Low · **Type** Functional · **Automated** manual · **Spec** Rewatches

**Preconditions:** Tester A has one log of a movie.

| # | Step | Expected result |
|---|---|---|
| 1 | Click **Log again**, untick **I've watched this before**, save | The watch is saved and is not marked as a rewatch (no rewatch icon in the diary) |

---

### TC-LOG-013 · Rewatches appear as rewatches in the diary, feed and stats

**Priority** Medium · **Type** Functional · **Automated** manual · **Spec** Rewatches

**Preconditions:** Tester A has two watches of a movie, the second marked as a rewatch. Tester B follows Tester A.

| # | Step | Expected result |
|---|---|---|
| 1 | Open Tester A's `/diary` | The rewatch row shows the rewatch icon |
| 2 | As Tester B, open the home feed | The item reads "Tester A **rewatched** *Title*" |
| 3 | Open Tester A's stats for the year | Films counts the movie once; watch time counts both watches |

---

### TC-LOG-014 · Double-clicking Save creates only one log

**Priority** Low · **Type** Negative (error guessing) · **Automated** manual · **Spec** —

**Preconditions:** Signed in as Tester A, no log of the movie, log modal open with a rating.

| # | Step | Expected result |
|---|---|---|
| 1 | Double-click **Save** quickly | The button shows **Saving...** and cannot be clicked again |
| 2 | Open **Watched N times** or the diary | Exactly one log exists |

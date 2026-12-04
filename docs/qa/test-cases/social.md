# SOC · Follows, activity feed and review likes

Discover page, following users, the home activity feed, and liking reviews.
Routes: `/`, `/discover`, `/user/[username]`, `/user/[username]/likes`.

---

### TC-SOC-001 · The Discover page is reachable for guests and shows browse sections

**Priority** Medium · **Type** Functional · **Automated** partial (e2e `home page loads successfully`) · **Spec** Discover, Follow, Activity feed

**Preconditions:** Signed out.

| # | Step | Expected result |
|---|---|---|
| 1 | Open `/` | Hero, search, sign-up prompt, Popular movies and Popular TV shows |
| 2 | Click **Discover** in the navbar | `/discover` with the mood picker and both Popular rows |
| 3 | Sign in and open `/` | Search and Pick up where you left off; no browse rows |

---

### TC-SOC-002 · A user can follow and unfollow another user

**Priority** High · **Type** Functional · **Automated** data access (follow on someone's behalf blocked) · **Spec** Discover, Follow, Activity feed

**Preconditions:** Signed in as Tester A, who does not follow Tester B.

| # | Step | Expected result |
|---|---|---|
| 1 | Open `/user/<Tester B>`, click **Follow** | The button reads **Following**; Tester B's Followers count rises by 1 |
| 2 | Reload | Still following |
| 3 | Click the button again | Unfollowed; the count drops back |
| 4 | Open `/user/<Tester A>` (own profile) | No Follow button |
| 5 | As a guest, open `/user/<Tester B>` | No Follow button |

---

### TC-SOC-003 · Follower and following lists open in a dialog for anyone

**Priority** Medium · **Type** Functional · **Automated** manual · **Spec** Discover, Follow, Activity feed

**Preconditions:** Tester B has at least one follower.

| # | Step | Expected result |
|---|---|---|
| 1 | As a guest, open `/user/<Tester B>` and click the Followers count | A dialog lists each follower with avatar and username |
| 2 | Click a username | That user's profile opens |
| 3 | Sign in as Tester A and open the dialog | Each row has a Follow button (none on Tester A's own row) |

---

### TC-SOC-004 · The home feed shows followed users' activity, newest first

**Priority** High · **Type** Functional · **Automated** manual · **Spec** Discover, Follow, Activity feed

**Preconditions:** Tester A follows Tester B. Tester B logs a movie, then a season, then adds a title to their watchlist.

| # | Step | Expected result |
|---|---|---|
| 1 | Signed in as Tester A, open `/` | The feed lists, newest first: the watchlist addition, the season log ("*Show* — Season N"), the movie log |
| 2 | Look at the movie item | "Tester B watched *Title*", rating stars, first lines of the review, a relative time |
| 3 | Have Tester B remove the watchlist item, reload | That item is gone from the feed |
| 4 | Have Tester B edit the movie log's rating, reload | The item does not move to the top |

---

### TC-SOC-005 · Being followed appears in the feed, even from someone not followed back

**Priority** Medium · **Type** Functional · **Automated** manual · **Spec** Discover, Follow, Activity feed

**Preconditions:** Tester A does not follow Tester B.

| # | Step | Expected result |
|---|---|---|
| 1 | As Tester B, follow Tester A | — |
| 2 | As Tester A, open `/` | "Tester B followed you" appears in the feed |

---

### TC-SOC-006 · The feed loads 10 items at a time and has an empty state

**Priority** Medium · **Type** Boundary · **Automated** manual · **Spec** Discover, Follow, Activity feed

**Preconditions:** Tester A follows users with 15 activity items in total. A fresh account follows no one and has no followers.

| # | Step | Expected result |
|---|---|---|
| 1 | As Tester A, open `/` | 10 items and **Show more** |
| 2 | Click **Show more** | 5 more items; no item repeated or missing |
| 3 | As the fresh account, open `/` | An empty-state message linking to member search |
| 4 | As a guest, open `/` | No feed |

---

### TC-SOC-007 · A user can like and unlike someone else's review

**Priority** High · **Type** Functional · **Automated** data access (like rules) · **Spec** Review likes

**Preconditions:** Tester B has reviewed *The Matrix*. Signed in as Tester A.

| # | Step | Expected result |
|---|---|---|
| 1 | On `/movie/603`, click the heart on Tester B's review | The heart is filled and the count rises by 1 immediately |
| 2 | Reload | Still liked, same count |
| 3 | Click the heart again | Unliked; the count drops |
| 4 | Repeat on a show page and a season page review | Same behaviour |
| 5 | Go offline and click the heart | An error toast; the heart and count return to their previous state |

---

### TC-SOC-008 · Guests see like counts, and the heart leads them to log in

**Priority** Medium · **Type** Access control · **Automated** manual · **Spec** Review likes

**Preconditions:** A review with at least one like. Signed out.

| # | Step | Expected result |
|---|---|---|
| 1 | Open the title page | The like count is visible |
| 2 | Click the heart | The browser lands on `/login`; no like is recorded |

---

### TC-SOC-009 · The likers dialog lists who liked a review

**Priority** Low · **Type** Functional · **Automated** manual · **Spec** Review likes

**Preconditions:** A review liked by Tester A and then Tester B.

| # | Step | Expected result |
|---|---|---|
| 1 | Click the like count | A dialog lists Tester B, then Tester A (newest first), with profile links |
| 2 | Press Esc | The dialog closes |
| 3 | Click a count of 0 | No dialog opens |

---

### TC-SOC-010 · Reviews can be sorted by Recent or Popular

**Priority** Medium · **Type** Functional · **Automated** manual · **Spec** Review likes

**Preconditions:** A title with three reviews: one with 2 likes, one with 1, one with none.

| # | Step | Expected result |
|---|---|---|
| 1 | Open the title page | **Recent** is selected; reviews are newest first |
| 2 | Choose **Popular** | URL has `?reviews=popular`; order is 2 likes, 1 like, 0 likes |
| 3 | Reload | **Popular** is still selected |

---

### TC-SOC-011 · The liked reviews page lists a user's likes, and deleting a log removes its likes

**Priority** Medium · **Type** Functional · **Automated** manual · **Spec** Review likes

**Preconditions:** Tester A has liked Tester B's review.

| # | Step | Expected result |
|---|---|---|
| 1 | As a guest, open `/user/<Tester A>/likes` | Tester B's review is listed |
| 2 | As Tester B, open the home feed | "Tester A liked your review of *Title*" |
| 3 | Tester B deletes that log | — |
| 4 | Reopen the likes page and Tester B's feed | The review and the like item are gone |
| 5 | Open `/user/no-such-user-xyz/likes` | 404 page |

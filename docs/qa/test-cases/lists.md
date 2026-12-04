# LIST · Custom lists

Creating, editing, filling, reordering and deleting lists. Routes:
`/user/[username]/lists`, `/user/[username]/lists/[listId]`, and the add-to-list
modal on title pages.

---

### TC-LIST-001 · A user can create a list

**Priority** High · **Type** Functional · **Automated** manual · **Spec** Custom lists

**Preconditions:** Signed in as Tester A.

| # | Step | Expected result |
|---|---|---|
| 1 | Open the **Lists** card on `/user/<Tester A>` | The lists page opens |
| 2 | Click **New list**, enter a title and description, click **Create list** | The list is created and shown with its title and description |
| 3 | Go back to the profile | The **Lists** card count rose by 1 |

---

### TC-LIST-002 · List titles and descriptions are validated at their limits

**Priority** Medium · **Type** Boundary, Negative · **Automated** manual · **Spec** Custom lists (title required, ≤100 characters; description ≤1,000)

**Preconditions:** Signed in as Tester A, the new list form is open.

| # | Step | Expected result |
|---|---|---|
| 1 | Submit with an empty title | A clear error; no list created |
| 2 | Submit with a title of only spaces | A clear error; no list created |
| 3 | Submit a 100-character title | Created |
| 4 | Submit a 101-character title | A clear error |
| 5 | Submit a 1,000-character description | Created |
| 6 | Submit a 1,001-character description | A clear error |

---

### TC-LIST-003 · The owner can edit and delete a list

**Priority** High · **Type** Functional · **Automated** manual · **Spec** Custom lists

**Preconditions:** Tester A has a list with 2 titles.

| # | Step | Expected result |
|---|---|---|
| 1 | Open the list, edit the title and description, save | The new values are shown, also after reload |
| 2 | Delete the list and confirm | The list is gone from the lists page; its URL now shows a 404 |

---

### TC-LIST-004 · A title can be added to and removed from lists on its page

**Priority** High · **Type** Functional · **Automated** manual · **Spec** Custom lists

**Preconditions:** Signed in as Tester A, who has two lists.

| # | Step | Expected result |
|---|---|---|
| 1 | Open `/movie/603`, click the add-to-list button | A modal lists Tester A's lists with checkboxes |
| 2 | Tick both lists | *The Matrix* is added to both |
| 3 | Untick one | It is removed from that list only |
| 4 | Create a new list from inside the modal | The new list appears in the modal and can be ticked |
| 5 | As a guest, open `/movie/603` | No add-to-list button |
| 6 | Open a season page | No add-to-list button (lists hold movies and shows only) |

---

### TC-LIST-005 · A title cannot appear twice in the same list

**Priority** Medium · **Type** Negative · **Automated** manual · **Spec** Custom lists

**Preconditions:** *The Matrix* is in Tester A's list.

| # | Step | Expected result |
|---|---|---|
| 1 | On the list page, open the add panel and search for *The Matrix* | It is shown as already in the list and cannot be added again |
| 2 | From `/movie/603`, open the add-to-list modal | The list is already ticked |

---

### TC-LIST-006 · A list cannot hold more than 100 titles

**Priority** Low · **Type** Boundary · **Automated** manual (also enforced by the database) · **Spec** Custom lists

**Preconditions:** A list with 99 titles (prepared with a test account).

| # | Step | Expected result |
|---|---|---|
| 1 | Add a 100th title | Added |
| 2 | Look for a way to add a 101st | The add slot is hidden on the list page |
| 3 | Try adding a title to this list from a title page's modal | The add is refused with an error message (record the wording); the list keeps 100 titles |

---

### TC-LIST-007 · The owner can reorder a list by dragging or with the keyboard

**Priority** Medium · **Type** Functional, Accessibility · **Automated** manual · **Spec** Custom lists

**Preconditions:** Tester A has a list with 3 titles.

| # | Step | Expected result |
|---|---|---|
| 1 | Drag the 3rd title to the first position | The order and position numbers update |
| 2 | Reload | The new order is kept |
| 3 | Reorder with the keyboard (focus the handle, arrow keys) | The order changes and is kept |

---

### TC-LIST-008 · The lists page shows 20 lists per page

**Priority** Low · **Type** Boundary · **Automated** manual · **Spec** Custom lists

**Preconditions:** A test account with 21 lists.

| # | Step | Expected result |
|---|---|---|
| 1 | Open its lists page | 20 lists and a way to reach the next page |
| 2 | Go to the next page | The 21st list; none repeated |

---

### TC-LIST-009 · A failed reorder or removal restores the list and shows an error

**Priority** Low · **Type** Negative (error guessing) · **Automated** manual · **Spec** Custom lists, Showcase save recovery

**Preconditions:** Tester A's list with 3 titles is open.

| # | Step | Expected result |
|---|---|---|
| 1 | Go offline, drag a title to a new position | An error toast; the previous order comes back |
| 2 | Still offline, remove a title with × | An error toast, not an error page |
| 3 | Go online, remove a title, then click **Undo** offline | An error toast, not an error page |

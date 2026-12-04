# AUTH · Authentication and account

Sign up, email confirmation, log in and out, Google sign-in, usernames and password
changes. Routes: `/signup`, `/login`, `/choose-username`, `/settings`.

---

### TC-AUTH-001 · A new user can sign up with a username, email and password

**Priority** High · **Type** Functional · **Automated** partial (e2e `collects a username at signup and saves it to the new profile`, up to step 3) · **Spec** Success Criteria

**Preconditions:** Signed out. The email address and username are not registered.

| # | Step | Expected result |
|---|---|---|
| 1 | Open `/signup` | A form with Username, Email, Password and Confirm password fields and a **Sign up** button |
| 2 | Enter a new username, a new email, and the same valid password in both password fields | No validation errors are shown |
| 3 | Click **Sign up** | A **Check your email** page is shown. The user is not signed in yet |
| 4 | Open the confirmation email sent to that address | The email contains a confirmation link |

---

### TC-AUTH-002 · Confirming the email signs the new user in with their chosen username

**Priority** High · **Type** Functional · **Automated** manual · **Spec** Success Criteria

**Preconditions:** TC-AUTH-001 completed; the confirmation email is open.

| # | Step | Expected result |
|---|---|---|
| 1 | Click the confirmation link | The app opens signed in, on the home page |
| 2 | Look at the navbar | It shows the username chosen at sign-up |
| 3 | Open `/user/<that username>` | The new user's public profile opens, with no logs yet |

---

### TC-AUTH-003 · A user can log in, log out and log back in

**Priority** High · **Type** Functional · **Automated** e2e (`logs in, logs out, and logs back in`) · **Spec** Success Criteria

**Preconditions:** Tester A exists and is signed out.

| # | Step | Expected result |
|---|---|---|
| 1 | Open `/login`, enter Tester A's email and password, click **Log in** | The user is signed in; the navbar shows Tester A's username |
| 2 | Reload the page | The user is still signed in |
| 3 | Click **Log out** | The user is signed out; the navbar shows **Log in** again |
| 4 | Log in again with the same credentials | The user is signed in |

---

### TC-AUTH-004 · Logging in with a wrong password is rejected

**Priority** High · **Type** Negative · **Automated** manual · **Spec** Success Criteria

**Preconditions:** Tester A exists and is signed out.

| # | Step | Expected result |
|---|---|---|
| 1 | Open `/login`, enter Tester A's email and a wrong password, click **Log in** | An error message is shown. The user stays on `/login` and is not signed in |
| 2 | Enter an email that is not registered and any password, click **Log in** | The same kind of error is shown. The message does not reveal whether the email is registered |

---

### TC-AUTH-005 · Sign-up is rejected when the two passwords differ

**Priority** Medium · **Type** Negative · **Automated** manual · **Spec** Success Criteria

**Preconditions:** Signed out.

| # | Step | Expected result |
|---|---|---|
| 1 | On `/signup`, fill in a valid username and email, and two different passwords | — |
| 2 | Click **Sign up** | The error **Passwords don't match.** is shown. No account is created and no email is sent |

---

### TC-AUTH-006 · Sign-up is rejected when the username is already taken

**Priority** Medium · **Type** Negative · **Automated** e2e (`rejects signup with a username that's already taken`) · **Spec** Success Criteria

**Preconditions:** Signed out. Tester A's username is known.

| # | Step | Expected result |
|---|---|---|
| 1 | On `/signup`, enter Tester A's username, a new email and matching passwords | — |
| 2 | Click **Sign up** | The error **That username is already taken.** is shown. No account is created |

---

### TC-AUTH-007 · Usernames outside the allowed length or characters are rejected

**Priority** Medium · **Type** Boundary · **Automated** manual · **Spec** Not stated: *to confirm against the spec*. Observed rule: 3–20 characters, letters, digits and `_`

**Preconditions:** Signed in as Tester A, on `/settings`, username field in edit mode.

| # | Step | Expected result |
|---|---|---|
| 1 | Enter `ab` (2 characters) | A format message is shown; saving is not possible |
| 2 | Enter `abc` (3 characters, unused) | The username is reported as available |
| 3 | Enter a 20-character unused username | The username is reported as available |
| 4 | Enter a 21-character username | A format message is shown; saving is not possible |
| 5 | Enter `bad name!` and then `ünal` | A format message is shown for both |
| 6 | Enter `   abc   ` (spaces around a valid name) | Spaces are ignored, or a format message is shown. Record which |

---

### TC-AUTH-008 · A new Google account must choose a username before using the app

**Priority** High · **Type** Functional · **Automated** partial (e2e `gates a user without a username to /choose-username…` covers steps 2–4 without Google) · **Spec** Success Criteria

**Preconditions:** Signed out. A Google account that has never used Screenlog.

| # | Step | Expected result |
|---|---|---|
| 1 | On `/login`, choose to continue with Google and complete Google's sign-in | The user returns to Screenlog signed in |
| 2 | Observe the page | The user is on `/choose-username` |
| 3 | Try to open `/diary` directly | The user is sent back to `/choose-username` |
| 4 | Enter a valid, unused username and save | The user can now open any page; the navbar shows the new username |

---

### TC-AUTH-009 · A user can change their username from Settings

**Priority** Medium · **Type** Functional · **Automated** e2e (`lets a logged-in user change their username from /settings`) · **Spec** Success Criteria

**Preconditions:** Signed in as Tester A, on `/settings`.

| # | Step | Expected result |
|---|---|---|
| 1 | Look at the Username field | It is disabled, shows the current username and has an **Edit** button |
| 2 | Click **Edit**, change the value, click **Cancel** | The field shows the saved username again and is disabled |
| 3 | Click **Edit**, enter a new unused username | After a short pause the username is reported as available |
| 4 | Save | A success toast is shown; the field is disabled again |
| 5 | Reload, then open `/user/<new username>` | The new username is kept and the profile opens under it |

---

### TC-AUTH-010 · An email/password user can change their password

**Priority** High · **Type** Functional · **Automated** manual · **Spec** Feature 8

**Preconditions:** Signed in as Tester A (email/password), on `/settings`.

| # | Step | Expected result |
|---|---|---|
| 1 | Look at the Password section | Only a **Change password** button is shown |
| 2 | Click it | Current password and new password fields appear; the current password field has focus |
| 3 | Enter the correct current password and a new password of 8 or more characters, submit | A success toast is shown and the form closes |
| 4 | Log out, log in with the **new** password | Login succeeds |
| 5 | Log out, log in with the **old** password | Login fails |

**Cleanup:** change the password back.

---

### TC-AUTH-011 · Changing the password fails with a wrong current password or a short new one

**Priority** Medium · **Type** Negative, Boundary · **Automated** manual · **Spec** Feature 8

**Preconditions:** Signed in as Tester A, the change password form is open.

| # | Step | Expected result |
|---|---|---|
| 1 | Enter a wrong current password and a valid new password, submit | **Current password is incorrect.** is shown; the form stays open |
| 2 | Enter the correct current password and a 7-character new password, submit | The new password is rejected as too short |
| 3 | Repeat step 2 with an 8-character new password | The change succeeds |
| 4 | Click **Cancel** with values entered | The form closes; nothing is submitted |

---

### TC-AUTH-012 · A Google-only account sees a note instead of the password form

**Priority** Medium · **Type** Functional · **Automated** manual · **Spec** Feature 8

**Preconditions:** Signed in as Tester G (Google only).

| # | Step | Expected result |
|---|---|---|
| 1 | Open `/settings` and find the Password section | A note explains the account signs in with Google. No password fields or **Change password** button are shown |

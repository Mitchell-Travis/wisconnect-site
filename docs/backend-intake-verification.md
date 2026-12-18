# WisConnect public forms and membership checks

Use a disposable PostgreSQL database, synthetic addresses ending in `@example.test`
and a local mail catcher with forwarding disabled. Keep real credentials out of
the test environment. Leave the public deployment unchanged during testing.

## Local results on 18 December 2026

All 14 backend suites passed together on PostgreSQL 17. The gateway checks,
TypeScript check and both hosted production builds passed. Playwright exercised
the forms in Chrome at 390 × 844 over local HTTPS. Mailpit captured SMTP with
STARTTLS. After stopping the API, an independent database query found the
following records for each test visitor.

| Build | Contact | Waitlist | Introduction | Newsletter | Invitations | Member accounts |
| --- | --- | --- | --- | --- | --- | --- |
| `enabled` | 1 | 1 | 1 reviewing | 1 confirmed then unsubscribed | 1 used | 1 |
| `forms` | 1 | 1 | 1 new | 1 confirmed | 0 | 0 |

The enabled run captured two inquiry notifications, one subscription email and
one invitation. The forms run captured the same first three messages. Staff
review and invitation retries used authenticated API calls from the browser.
These checks cover local behavior only. Live delivery and Railway settings
still need separate verification.

## Website modes

Set `WISCONNECT_ONLINE_SERVICES` identically at build and startup. Rebuild when
changing modes. The hosted gateway enforces the choice on each API request.

| Mode | Public website | Staff and members |
| --- | --- | --- |
| `disabled` | Contact, membership and waitlist prepare email drafts. Newsletter signup stays closed. | No API access |
| `forms` | Contact, waitlist and membership submissions, newsletter signup, confirmation and unsubscribe | No account access or directory API. Arrange separate protected staff access before collecting submissions. |
| `enabled` | All public endpoints | Login and authenticated features, subject to roles and permissions |

## Regression checks

From the repository root with the test database URL set and local Mailpit
listening on loopback ports 1025 and 8025, run the following checks.

```sh
npm run backend:check
npm run hosting:check
npm run typecheck
NEXT_PUBLIC_APP_ORIGIN=https://staging.example.test WISCONNECT_ONLINE_SERVICES=enabled npm run build:hosting
NEXT_PUBLIC_APP_ORIGIN=https://staging.example.test WISCONNECT_ONLINE_SERVICES=forms npm run build:hosting
```

Each build replaces the previous output. Test each build before building the
next one. For browser checks, use an isolated HTTPS origin mapped to loopback,
the private API on loopback, and a local SMTP capture with TLS. Use a fresh
synthetic email per run. Never record invitation or newsletter link tokens.

## Browser acceptance criteria

1. Confirm that an empty contact form stays on the page and shows validation
   errors. Submit a valid message. Simulate a lost response after the API saves
   it. Edit the message, cancel the edit and retry. Expect the original
   reference, one inquiry and one captured notification.
2. Submit a membership introduction and repeat after a lost response. Expect
   one introduction with the same reference. The receipt is on screen. An
   invitation requires a separate staff action.
3. Join the marketplace waitlist. After a lost response, change a field, restore
   its original value and retry. Expect one inquiry under `Marketplace waitlist`
   and one captured notification. This is a request for launch updates, separate
   from newsletter consent.
4. Subscribe to the newsletter. Use the captured confirmation link and confirm
   the subscription. Verify the subscriber status in PostgreSQL. Follow the
   unsubscribe link and verify that the address leaves the active list.
5. In `enabled` mode, verify anonymous access to application data returns 401.
   Sign in as a test administrator, find both inquiries, mark the introduction
   as reviewing and invite the applicant. Retry the same invitation request.
   Expect one captured invitation. Activate it in a fresh browser session,
   sign in and verify that the member receives 403 for both staff lists.
6. In `forms` mode, repeat the public checks and verify that login and account
   requests return 503. Confirm that no membership account or invitation is
   created by submitting an introduction.

## Before release

- Coordinate web and API versions. The API must accept the marketplace topic.
- Confirm who monitors the inquiry mailbox and reviews membership submissions.
  Verify the recipient address, sender, delivery and replies with authorized
  recipients in a separately approved mail test.
- Confirm protected administrator access, recovery, backups and monitoring.
  Test the selected mode and a rollback in staging.
- Obtain Mitchell's explicit authorization before deploying.

# Account onboarding and compact account card — 1 December 2026

The account entry now opens in a white drawer on the right of the map and both directory routes. On phones, it fills the screen. The native modal retains keyboard containment, Escape, the close control and return focus. The map stays underneath.

## Flow

1. Create an account or log in with Google or an email sign-in link.
2. New accounts choose optional TCL and partner/sponsor emails. Both choices start off unless that account already has saved choices.
3. Confirm age using the existing date validation and server-side `confirm_member_age` RPC.
4. Save any changed email choices through the existing `save_contact_preferences` RPC, after age confirmation succeeds.
5. Return to the map or open optional profile details. No professional profile is created as part of this flow.

Returning accounts with confirmed age open the approved option B: a centred, compact account card with a dark account header and Saved organisations, Profile and Emails as its three actions. The saved count reads that member’s `member_saved_organisations` rows. Empty lists show “No saved organisations yet”; a failed count shows “Open your saved list” while keeping the directory link available. Profile details remain optional. Profile and Emails now use matching compact cards, with a My account link returning to the overview. The profile shows Name, What you do and About you; photo, interests, affiliations and their sharing choices are collapsed under a disclosure. Profile completion is optional. Emails uses the verified sign-in address with the two existing choices and one save button. Privacy/help, suggestions, moderator navigation and sign-out remain available. The old `/map/onboarding.html` route forwards to the map drawer and preserves authentication query parameters and fragments. Authentication redirect URLs, public keys, database policies and schema are unchanged.

Only the two email choice booleans are kept temporarily in account-scoped session storage. Birth dates are cleared after an underage rejection, after server confirmation and after an uncertain save. A failed preference save after successful age confirmation can be retried without asking for the date again.

## Onboarding verification

| Boundary | Evidence | Scope |
| --- | --- | --- |
| Real map → account drawer | Browser captures at desktop and phone widths | Actual local map and downloaded sign-in SDK, signed out |
| Sign-in controls → Auth SDK | Browser regression test | Simulated email, resend, rate limits and Google redirects; no email sent |
| Email choices → age form | Browser regression test | Unticked defaults, selected choices retained, no writes before confirmation |
| Age form → RPCs | Browser regression test | Existing RPC names, arguments, identity check and call order |
| RPC response → UI | Browser regression test | Underage block, failed age retry, failed preference retry, completion and optional profile link |
| Returning account | Browser regression test | Existing eligible accounts bypass onboarding |
| Responsive and keyboard behaviour | Browser regression test and rendered review | Widths 1440, 390 and 320; Escape and return focus; Adult Lens and Child Lens |
| Existing directory and profile pages | Existing repository checks | Saved organisation controls; priority UI; all 184 generated profile pages |

A real email-link or Google OAuth round trip and real database writes have not been performed. Existing server contracts are reused. The release includes the account interfaces and their cache-version updates on the map, the map directory and the main-site directory. Production is published by the main branch’s existing GitHub Pages workflow.

To repeat the browser check, serve this repository on port 8765 and provide `@playwright/test` 1.58.2 through Node's module resolution. The check uses installed Google Chrome on macOS, `CHROME_EXECUTABLE` if specified, or Playwright's installed Chromium on other systems. `MCH_TEST_BASE_URL` overrides the local URL; `MCH_OUTPUT` overrides the screenshot folder.

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

In another terminal, with the test dependency available:

```sh
node scripts/check-onboarding-panel.cjs
node scripts/check-directory-saves.cjs
node scripts/check-priority-ui.cjs
node scripts/build-map-profiles.mjs --check
```

## Account card verification

The browser regression also checks empty and populated saved counts, duplicate-ID handling, count failures, profile/email navigation, return to the centred card, help controls, sign-out and narrow phone layouts. No profile write is required to open or use the account card.

The earlier design mockups remain local review material and are not part of this release.

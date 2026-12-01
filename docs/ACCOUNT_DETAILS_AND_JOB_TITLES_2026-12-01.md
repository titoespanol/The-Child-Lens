# Account details and organisation job titles — 1 December 2026

Profile and Emails now use the approved compact card style: dark header, white form surface, one save action and a return link to My account. Account use does not require completing a profile. Profile keeps Name, What you do and About you visible, with photo, interests and affiliations collapsed. Existing saved interests, affiliations and photo choices are retained when only the basic fields are edited.

Emails shows the verified sign-in address once and saves the two existing choices through the existing contact-preferences service. Both choices can be withdrawn. A failed save retains the form choices and provides a retry.

## Job titles per organisation

Each organisation’s Team section links to its Team page’s job-title editor. A signed-in member can edit a title for an organisation already in their saved profile affiliations. Guests are prompted to sign in; members without that affiliation can open Profile to add it. Work-email verification and claim delivery remain paused as before.

Titles reuse the existing owner-scoped affiliation record, with `role_is_organisation_specific` distinguishing an explicit organisation title from the general profile role. Saving one title does not modify the general role, another organisation’s title, or another member’s record. Private affiliations remain private. Editing your title on an existing public affiliation preserves its public state and appears immediately. Private and unapproved affiliations keep their existing state; this does not approve joining a team. Resharing preserves the explicit organisation title. An explicit title on a public affiliation can override a static sourced title for one unambiguous matching team member; a general role or ambiguous name match cannot.

The new API function is a security-invoker public wrapper around a private, authenticated-only implementation. The implementation uses the authenticated identity, checks the member’s saved affiliation and active organisation, and validates the 160-character limit. Existing owner SELECT policies and the absence of direct table-update access are preserved. No additional organisation-management permissions are granted.

## Validation

- The database integration test creates synthetic users inside a transaction, checks independent titles, owner isolation, publication/review behaviour, preserved sharing choices, unchanged-save revisions, clearing, length limits and unauthenticated rejection, then rolls everything back. No QA users remain.
- Browser checks cover collapsed optional profile fields, preservation of existing affiliations/interests, email save/retry, desktop/phone cards, team title save/retry, immediate-public and pending-membership feedback, sign-in and changed affiliations. Account writes in browser tests are simulated.
- Roster tests cover explicit title overrides, cleared titles and ambiguous identity matches.
- Existing onboarding, saved organisation, card, public-name and TCL marker tests pass. Generated profiles are rebuilt and checked; all 184 receive the updated roster code and title-editor link.
- The security advisor has the same pre-existing warning counts as before the migration; the new public wrapper is not SECURITY DEFINER and is not executable by anonymous users.

Migration: `20261201145954_organisation_job_titles` (recorded in the hosted migration history). Database checks are in `supabase/tests/organisation_job_titles.sql`; browser checks are `scripts/check-account-details-and-titles.cjs` and `scripts/check-onboarding-panel.cjs`.

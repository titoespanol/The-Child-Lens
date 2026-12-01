# Mobile layout and immediate job titles — 1 December 2026

## Organisation job titles

Members can edit their own title separately for each organisation. An edit on an existing public affiliation stays public and appears immediately on that organisation’s team page. Saving requests a fresh public roster; an older in-flight request cannot replace it. The initial approval of a new public team listing remains separate. Private affiliations remain private, and title edits cannot change another member’s details.

The hosted migration is `20261201152400_immediate_own_job_title_updates.sql`. Transactional database tests cover public, pending and private states, separate titles per organisation, owner isolation, length validation, clearing, and permission checks. Fixtures are rolled back; no real member records are modified.

## Landing page check

The phone header fits Home, About Us, Explore and More in one row. Updates and utility links live in More. Direct map and directory links sit in the hero. The mobile contact section uses a location link instead of the large embedded map, and its empty footer is removed. Desktop content and lens behaviour remain available.

## Search and filters check

The map uses a bottom search sheet. All five filter categories wrap visibly, have touch targets of at least 44 pixels, and show selected counts. Option pickers use a scrollable sheet with search and Done. Directory filters use the same visible wrapping layout. Search and filter state continue to use the original controls and URL.

The app measures its actual headers for panel offsets, including when switching lenses. Mobile attribution returns to the bottom corner after removing the obsolete bottom-navigation offset.

## Footer check

App footer links are copied into More, deduplicated by destination, before hiding their original footer. This includes correction, contribution and legal links on the map, directory, team and organisation pages. The original HTML footer remains available without JavaScript. Home and About Us are available in mobile More; desktop site navigation remains visible. Map attribution remains visible.

## Validation

Browser checks exercise widths of 320, 390 and 430 pixels, desktop navigation, Adult Lens and Child Lens, search, category selection and clearing, close/reopen persistence, keyboard dismissal, viewport overflow, and complete footer-link coverage. Account checks preserve optional profile fields and exercise email preferences and job-title saves using mocked account calls. Roster tests cover explicit title overrides and concurrent refreshes. The organisation generator verifies all 184 pages.

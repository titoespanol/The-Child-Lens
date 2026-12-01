# Consolidated site update — 1 December 2026

## Cookies and measurement

The single Cookies banner now survives homepage hydration. The approved cream remains unchanged. Google Analytics covers Home, About, map, directory, organisation, Team and Network pages after consent. URLs sent to Google omit query strings and fragments. Search Console was linked successfully to the TCL Website stream (16421343867).

Microsoft Clarity project `zmg56ajjde` was created after explicit user approval of its Health & Wellness terms. Strict text masking is selected in Clarity and also applied in page markup before the loader runs. The integration is limited to Home, About and organisation reading pages without query strings or fragments. Map/directory searches, Team and account-management pages are excluded from recordings. Expanding recordings to those flows remains separate work. Advertising storage is denied. A new consent version asks existing visitors again before adding the new provider. Cookie and privacy notices describe the actual scope.

## Evidence privacy

Migration `20261201184215_private_listing_evidence.sql` removes public/member SELECT access to organisation evidence URLs/types and relationship, taxonomy and funding evidence URLs. Existing row policies and write permissions remain unchanged. A generated public boolean preserves verified founding-year display without exposing the supporting URL.

Original source columns remain in SQL. Four former static datasets (184 current organisations, 3 team records and two 115-record embedded fallbacks) are archived in the restricted `private.mch_evidence_archive` table. Public JSON and both browser bundles contain only the required public fields. The public team renderer no longer depends on an evidence URL to show a published member. This does not erase previously published Git history or copies already downloaded.

## Copy and pages

The TCL category line now reads Venture Builder and Advisory Firm, preserving its original filter category. The remaining source-link wording in llms.txt is removed. All 184 organisation pages are regenerated with current script versions and their canonical URLs, structured data and sitemap entries.

## Checks

Privacy checks verify that six anonymous evidence requests are denied while the complete public directory still loads, and verify sanitised snapshots and embedded fallbacks. Browser checks cover fresh homepage consent, persisted rejection, acceptance, withdrawal and exactly one canonical page view across seven public routes. Clarity loading, masking and advertising denial are tested with all analytics network traffic blocked. Account/title fixtures and existing map/pin/page regressions remain in place.

Search indexing remains controlled by Google. Existing noindex and canonical exclusions are not blindly removed. Further work is to inspect representative new profiles and the seven previously reported crawled-but-not-indexed URLs, then request indexing where appropriate. Vercel remains paused.

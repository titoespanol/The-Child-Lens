# Website interface update — 30 November 2026

Correction links now sit with legal links in the footer, including the mobile map footer. Company profile email links retain the listing name and canonical URL. The duplicate correction action in the directory content was removed.

Organisation, founding-year, team and network reference links no longer render in the public interface. Source columns, original snapshots, database permissions and SQL records are unchanged. This is a display change, not a database access-control change. Self-reported affiliation labels were removed from team lists, account messages and the corresponding explanatory copy. Team member publication and withdrawal choices are unchanged.

Organisation relationships such as Taskforce membership load on the full company profile only. Map and directory cards retain specialty and technology filters. The map no longer fetches unused relationship rows.

The TCL marker uses the existing original logo artwork on white. Collision spacing accounts for neighbouring pins and groups, both for the featured marker and the selected marker. Visual offsets update when the camera changes; database coordinates stay unchanged. TCL's description calls it a Venture Builder and Advisory Firm. Its founding year is omitted from the interface. Its stored organisation type is preserved for filter compatibility.

Map/Directory controls now have explicit matching background and label colours for inactive hover and active hover. Reduced motion is respected. Malformed existing consent script and stylesheet tags were repaired.

Validation: 184 regenerated company pages pass the generator consistency check. Pin-layout regression checks cover collisions and viewport edges, filter compatibility, preserved original data, profile footer placement and structured metadata. All 38 existing website checks pass. Browser checks covered Barcelona clusters, the mobile TCL card, map-to-directory filters, an expanded directory card, Adult Lens/Child Lens, and the ABPI Taskforce relationship on its company page.

## Cookie banner and map card follow-up

The shared cookie banner says “Optional cookies help us understand visits across The Child Lens website.” Its dark information link reads “Learn about how we use Cookies”. The message is above the controls; Accept and Reject remain together, with the information link below on phones. Consent behaviour is unchanged. Both consent assets now use content-based versions across all public entry points, including regenerated profiles.

Map cards now contain only linked company logo and name, description and all specialty/technology/stage tags. Both identity links open the company profile. The mobile sheet follows the same content rule and retains its close and resize controls. Company profiles include their logo, location, team, website, copy-link action, affiliations and claim/management entry points. Bundled logo paths work on nested profile URLs. Team empty/error states remain visible.

Existing limits: the public dataset supplies city/country, with no street-address fields exposed to this client; database access has not been expanded. The claim entry point retains the existing paused work-email verification flow.

Validation: desktop logo click and mobile name click open the company page. Mobile cards omit metadata/actions/team, while the company page renders branding and details. Cookie controls align and Reject dismisses the banner. Map-card regression checks verify both identity links, all tags, and the absence of extra actions or team loads.

## Company-name page addresses

Company profiles use name-based addresses instead of import IDs such as kidsx-25. Riley Hospital for Children is now /map/organisations/riley-hospital-for-children/. The profile-slugs registry preserves assigned addresses across refreshes and disambiguates duplicate names. Internal database IDs and all organisation relationships remain unchanged.

All 184 legacy addresses remain as redirects, preserving query strings and fragments in browsers. Map cards, directory pages, affiliation links, team return links, share URLs, canonical metadata and sitemaps use the named addresses. Regression checks cover unique addresses, all canonical pages, all legacy redirects and sitemap entries. Browser checks verified the Riley legacy redirect and the map-card-to-company round trip.

## Site-wide internal-label audit

Audited public HTML text and accessibility labels, map and directory links, company profiles, network cards, account affiliations, team and claim routes, organisation management and moderator renderers. Actual organisation names such as KidsX remain intact.

Map, group, team, claim and management references use company names. Legacy references resolve to the original database ID before filtering, data lookup or requests. The generated registry supplies all 184 names. Account affiliation links and screen-reader labels no longer fall back to raw IDs. Detail displays resolve known organisation IDs to names and omit technical identifiers. Missing names use an unavailable message. Network cards no longer expose raw review-status values.

Underlying IDs, SQL, saved affiliations, permissions, request arguments and original audit snapshots are unchanged. No account or moderation actions were submitted. Authenticated display cases were reviewed in code and checked with fixtures; public map, directory group filters, company-to-team navigation, organisation management and the guest account modal were checked in the browser. All 38 existing website checks, profile-generation checks and public-name compatibility regressions pass.

## Simplified Directory cards

Directory cards now share the map card renderer: linked logo and company name, description and all stage/specialty/technology tags. Cards are plain articles, with no accordion, location metadata, team, website, management links or Save controls. Both static fallback directories use the same content rule.

Save/Remove is available on the company profile using the existing saved-organisation service. The Directory's Saved organisations filter remains available and does not add controls inside its cards. Existing saved IDs and permissions are unchanged. Guest Save opens the existing sign-in flow with a named organisation reference.

Validation: desktop logo and mobile name navigation, mobile layout, guest Save/sign-in entry and the saved-list guest state were checked in the browser. Card checks cover both map and Directory renderers. Mocked account checks verify saved filtering and company-page Save/Remove with the original database ID, without writing live account data. All 184 generated profiles, named-URL checks and all 38 existing website checks pass.


## Company profile release — 1 December 2026

- Reorganised all 184 company profiles with a clear identity/description header, section navigation, separate location/details/team/affiliations panels and grouped claim/manage actions.
- Added explicit affiliation loading, empty and retry states. Links to related organisations use published company-name URLs only.
- Retained save/remove behaviour, copy-link actions, existing claims pause and management permissions.
- Public street addresses are limited to hospitals, universities and research centres. Other organisations show city and country only, including structured data.
- Applied 12 independently checked registered-office records, including the responsible legal organisation and building-level map coordinates. For departments, these use the parent legal organisation’s registered office as requested.
- Supporting address and coordinate evidence was appended to the existing private SQL audit under `registered-offices-2026-12-01`. No existing database records, IDs, grants or permissions were changed.
- Registered-office audit is **not complete**: 93 of the 105 eligible institutional listings remain to be verified. Their profiles retain city/country with an explicit confirmation-pending message; existing map coordinates are retained until a registered-office replacement is verified.
- Verified desktop and phone layouts in Adult Lens and Child Lens; checked populated/empty team and affiliation panels, claim destination, all profile URLs, minimal card layouts, saved organisations and all 38 site metadata checks.

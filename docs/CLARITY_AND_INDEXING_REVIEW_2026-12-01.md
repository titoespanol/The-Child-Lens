# Clarity privacy and indexing review — 1 December 2026

## Clarity privacy check

Public map and Directory recordings now use the same consent choice as public reading pages. A local privacy controller configures Clarity's upload callback before the SDK starts. Every recording batch is parsed and stripped of URL query strings and fragments before it can leave the browser. This covers page, clicked-link, resource and referrer URLs while preserving the original searchable/shareable app URL. Invalid batches are discarded. Uploads omit Cookie and Referer headers. Advertising storage stays denied; advertising-cookie capture, diagnostic reports and alternate upload paths are disabled.

All document text/images and form values remain masked. Account, email-preference, suggestion and Saved-list controls stop recording before private content is rendered; buffered recordings are discarded. Recordings remain off for the rest of that page visit. Authentication callbacks and private/account URL parameters never start Clarity. Team and management pages remain excluded. Rejecting/withdrawing consent blocks the loader and recording transport.

The implementation is checked against Microsoft's current SDK, not a mock recording API. Synthetic private markers are placed in search inputs, query parameters, fragments, referrers, links, advertising cookies and a private dialog. All collector requests are intercepted locally and checked for those markers; no QA recording reaches Microsoft. Account/title and mobile UI regressions are checked separately.

To refresh the public vendor fixtures before a privacy test:

```
node scripts/fetch-clarity-fixtures.cjs
node scripts/check-clarity-privacy.cjs
```

The browser suite uses the existing Playwright installation and Google Chrome. `MCH_LIVE=1` tests published pages with the same locally intercepted collector; `MCH_VIEWPORT=1440` checks the desktop layout. Microsoft exposes `Config.upload` as a callback in its [configuration types](https://github.com/microsoft/clarity/blob/master/packages/clarity-js/types/core.d.ts), and [the upload implementation](https://github.com/microsoft/clarity/blob/master/packages/clarity-js/src/data/upload.ts) passes the uncompressed JSON through it. The controller also forces strict masking locally and retains consent-v2 advertising denial.

## Search Console indexing review

The aggregate report was last updated 27 November 2026, so its counts do not represent the later named-page releases. All 26 excluded examples were inspected:

- 12 noindex examples: 11 organisation-management URLs and one duplicate Team page. These exclusions are intentional and retained.
- 7 proper-canonical alternatives: three organisation map queries, `/index.html`, and the account, suggestion and email-updates map variants. They correctly consolidate to their canonical pages and are retained.
- 7 crawled-but-not-indexed examples: five old organisation addresses, a Laerdal map query and `/favicon.ico`. The old pages redirect to the named company pages; the map query and image asset do not need independent HTML search listings.

Current company pages checked individually in Google's URL Inspection all report **URL is on Google / Page is indexed**:

| Current company page | Old report reference |
| --- | --- |
| [AngelEye Health](https://thechildlens.com/map/organisations/angeleye-health/) | research-angeleye |
| [Ann & Robert H. Lurie Children’s Hospital](https://thechildlens.com/map/organisations/ann-robert-h-lurie-childrens-hospital-of-chicago/) | kidsx-20 |
| [ECHO](https://thechildlens.com/map/organisations/european-childrens-hospitals-organisation-echo/) | research-echo |
| [GOSH DRIVE](https://thechildlens.com/map/organisations/gosh-drive/) | research-gosh-drive |
| [KidsX](https://thechildlens.com/map/organisations/kidsx/) | research-kidsx |
| [Laerdal Million Lives Fund](https://thechildlens.com/map/organisations/laerdal-million-lives-fund/) | organisation map query |
| [The Child Lens](https://thechildlens.com/map/organisations/the-child-lens/) | additional check |

AngelEye's inspection also reports a successful smartphone crawl on 1 December and the inspected address as Google's chosen canonical. There is no reason to request indexing of these already indexed pages or validate intentional exclusions as errors.

An independent live crawl of **all 184 published organisation pages** verifies HTTP 200, no HTML/header noindex, one main heading, unique title, self canonical, matching WebPage/organisation structured data, breadcrumbs and sitemap membership. The sitemap contains 191 unique clean URLs. Five old addresses were checked for immediate meta refresh plus the new canonical. Google [treats immediate meta refresh as a permanent redirect](https://developers.google.com/search/docs/crawling-indexing/301-redirects), which is suitable for the existing static host.

This review verifies technical indexability for all published company pages and Google's indexed status for the seven pages above. It does not claim Google has indexed every one of the 184 pages or guarantee rankings. Aggregate report refresh and future crawling remain Google's processing work.

## Remaining-audit closure

The earlier audit's implementation items are complete: persistent single Cookies banner and brand cream; public Team/Network Analytics coverage; Search Console linked to Analytics; restricted SQL evidence and sanitised public datasets; source-copy cleanup in both llms files; complete TCL label; mobile controls and consolidated More links; anchored TCL marker; and paused Vercel deployment. MapLibre and the 184 named pages remain in place.

The crawler policy was reviewed rather than changed: ordinary search crawlers can access the public pages. Existing GPTBot/ClaudeBot/Google-Extended bulk/model-use restrictions are separate from search indexing. Google explicitly says [Google-Extended does not affect inclusion in Search](https://developers.google.com/search/docs/fundamentals/gen-ai-controls), and OpenAI documents [independent search and training crawler controls](https://developers.openai.com/api/docs/bots).

Historical Git revisions and previously downloaded copies cannot be recalled by a site update. No destructive history rewrite is part of this release. Heatmaps and aggregate search reports populate through normal provider processing; there is no remaining deployment step to make that immediate.

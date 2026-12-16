# Specialty catalogue release

Implements the 29-category discovery proposal dated 30 November 2026. Category labels are a presentation layer over controlled taxonomy terms. Topics can belong to multiple categories without duplicate term records. Supabase serves the authoritative catalogue; the repository contains a matching fallback catalogue.

## Behaviour

- Specialty filters use reviewed organisation-term assignments. Topic assignments include their categories in broad searches; broad assignments never imply topics.
- Legacy combined labels remain stored. They are not split, broadened or promoted to verified assignments.
- Profiles show reviewed categories and explicit topics. Synonyms support search.
- Private specialty interests are stored separately from existing free-text interests and email preferences. They have their own save action in account profiles and onboarding.
- Signed-in members can propose organisation tags with an evidence link. Suggestions remain private to their submitter and moderators until approval. Approval publishes only the proposed term with its evidence and context, recording reviewer and review date.
- The moderation page includes a separate specialty review panel. Existing moderation queues are unchanged.

## Data review

The mapping worksheet is in specialty-migration-review.csv. Rows marked for review require source evidence before mapping. In particular, combined cancer/blood, digestive/nutrition, eyes/ears/oral, general/preventive, infection/immunity, pregnancy/newborn and rehabilitation/disability labels cannot establish each separate new specialty.

At migration verification, all 1,055 original assignments remained intact: 992 legacy_unreviewed, 34 source_verified and 29 curator_reviewed. This implementation does not claim that the outstanding source review has been completed. Empty specialty results may reflect missing reviewed tags.

Shared topics: newborn feeding across Newborn care and Nutrition & feeding; neonatal intensive care across Newborn care and Emergency & critical care; eczema across Skin health and Allergy & immune conditions. The more specific eczema-associated-with-allergy topic remains separate.

## Validation

Five specialty tests passed against the active website modules: explicit-topic filtering, broad-category exclusions, shared topics, synonyms and URL state. The earlier standalone implementation passed 63 regression tests; the active website’s full release suite runs in GitHub Actions. The GitHub Pages profile build and its freshness check passed for 184 organisation pages.

Live SQL verified 29 categories, 209 category/topic links, three shared topics, unchanged original assignment counts, RLS on all four new tables, no anonymous suggestion writes, no direct member writes to published tags, and isolation for a non-moderator identity.

The migration is additive. Rollback of the frontend can retain the catalogue and submitted interests/suggestions without deleting data. The active publication path is GitHub Pages in titoespanol/The-Child-Lens. The standalone Mapping-Childrens-Health repository is an older Vercel release path. Browser validation runs in the existing GitHub Pages pull-request checks. No Vercel deployment is needed for this website.

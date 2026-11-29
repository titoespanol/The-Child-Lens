# The Child Lens website

Use plain British English in public-facing copy. Read each sentence as if you were explaining the page to someone in person. Name the thing or action directly, such as “Website”, “Show on map”, or “Clear filters”. Write status messages around what happened and the next available action. Keep editorial copy grounded in the source material.

- Give every heading, sentence and control a purpose. Keep the most relevant action close to the content it affects. Use one control per action in each panel. Remove introductions that repeat a heading or an adjacent label and links that share the same destination.
- Use familiar link, button and disclosure patterns. Use links for navigation, buttons for actions, and clear accessible names for icon controls. Retain keyboard focus, touch targets and useful status announcements when shortening the visible copy.
- Show counts when they help visitors act, such as a selected map group or area. Keep dataset totals, internal review terms and filler out of the interface. Put useful source and review information where it helps someone assess a listing.
- Check the actual pages at desktop and phone widths. Open and close panels, try empty and populated states, and check the reading order and actions with Adult Lens and Child Lens where relevant.
- Edit the organisation profile template in `scripts/build-map-profiles.mjs` and its styles in `map/profile-pages.css`. After a template change, run `node scripts/build-map-profiles.mjs`, then `node scripts/build-map-profiles.mjs --check`. Confirm the generated pages still include canonical URLs, structured data and the available source links.

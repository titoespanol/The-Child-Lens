# TCL marker position — 1 December 2026

The featured TCL logo was being moved away from its recorded position to avoid other map markers. At low zoom, the visual offset made the organisation appear to be in another country or continent.

The featured and selected TCL markers now use zero visual offset. Both remain anchored to the existing Barcelona coordinates, longitude 2.1699 and latitude 41.3879. No stored coordinates, organisation records or cluster counts were changed. Other selected-marker behaviour is unchanged.

Validation:

- `node scripts/check-tcl-anchor.cjs` covers an overlapping cluster, both TCL states, phone/desktop container widths, wrapped world copies and resetting an already displaced marker.
- Browser checks compared the marker's rendered centre with the projected Barcelona coordinate at zooms 1, 2.5, 4 and 8, at widths 390 and 1440, featured and selected. Every offset was zero, and every rendered position was within 1.5 pixels of the coordinate.
- Map/Directory card checks, priority UI checks and all 184 generated profile checks passed.

The map entry point uses a new app script version so returning visitors receive the fix.

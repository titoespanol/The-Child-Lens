# Registered-office review — 1 December 2026

73 of 105 eligible institutional listings now have verified registered-office addresses and map coordinates. 32 remain. Street addresses remain hidden for other organisation types.

Batch 2 adds 15 listings. Legal entities were checked against institutional legal notices, government registers, constitutions or statutory headquarters records. Coordinate lookups were reviewed before publication; road-only and transport-stop matches were rejected.

Supporting evidence is stored in the existing private SQL audit under `registered-offices-2026-12-01-batch02`. Public data contains address facts only. No original organisation rows, IDs, permissions or claim settings were changed.

## Published in batch 2

- American Memorial Hospital — Centre Hospitalier Universitaire de Reims, Reims
- Alder Hey Children's Hospital — Alder Hey Children’s NHS Foundation Trust, Liverpool
- Birmingham Children's Hospital — Birmingham Women’s and Children’s NHS Foundation Trust, Birmingham
- Royal Manchester Children's Hospital — Manchester University NHS Foundation Trust, Manchester
- Sheffield Children's Hospital — Sheffield Children’s NHS Foundation Trust, Sheffield
- Royal Aberdeen Children's Hospital — NHS Grampian, Aberdeen
- Wilhelmina Children's Hospital — Universitair Medisch Centrum Utrecht, Utrecht
- Children's Hospital Zagreb — Klinika za dječje bolesti Zagreb, Zagreb
- Children’s Clinical University Hospital — Valsts SIA Bērnu klīniskā universitātes slimnīca, Rīga
- Hospital Infantil i Hospital de la Dona Vall d'Hebron — Institut Català de la Salut, Barcelona
- Zentrum für Kinderheilkunde und Jugendmedizin, Universitätsklinikum Gießen — Universitätsklinikum Gießen und Marburg GmbH, Gießen
- Heim Pál National Pediatric Institute — Heim Pál Országos Gyermekgyógyászati Intézet, Budapest
- Queen Fabiola Children's University Hospital — Association Hospitalière de Bruxelles – Hôpital Universitaire des Enfants Reine Fabiola, Bruxelles
- Children's Memorial Health Institute — Instytut Pomnik – Centrum Zdrowia Dziecka, Warszawa
- Tallinn Children's Hospital — Sihtasutus Tallinna Lastehaigla, Tallinn

Validation: profile generation consistency; all 184 profile layouts; minimal Map/Directory cards; saved organisations; public names and legacy links; original-data preservation.

## Batch 3

Added 16 offices validated against issued, active and fully corroborated GLEIF legal-entity records. Registered-agent addresses are retained when they are the legal address recorded for the responsible hospital or operator. Unrelated foundations, pension trusts and similarly named entities were rejected. Street-only, incorrect-state and other ambiguous coordinate matches remain unpublished.

Added US state abbreviations to the full registered-office addresses and structured data. Profile titles now use the company name only; the heading facts explicitly label registered-office locations, preventing a legal-agent city from being presented as the hospital’s clinical location.

Supporting legal-register and coordinate evidence is retained privately under `registered-offices-2026-12-01-batch03`.

## Batch 4

Added nine offices from official corporate registers, institutional legal notices, statutory health-service information and legal-entity-control filings: Erasmus MC, NCCHD Japan, Osaka Prefectural Hospital Organization, Morozov, Dmitry Rogachev, LMU Klinikum, Guy’s and St Thomas’, Heidelberg’s clinical operator and CAHS Western Australia.

Osaka’s parent-office pin uses the exact location published by Japan’s Ministry of Health medical-institution directory, corroborated against the government corporate registered address. Named campus coordinates were retained only where the newly verified legal address is at that same campus. Transport-stop and nearby-museum candidates were rejected.

Supporting evidence is stored in the private SQL audit under `registered-offices-2026-12-01-batch04`.

## Batch 5

Added ten offices: Colorado, Atlantic Health, Cardiff and Vale, ULS Coimbra, Padova, KKH Singapore, Intermountain, SJD Research Foundation, Seoul National University Hospital and Kyungpook National University Hospital.

Resolved address conflicts using the current source with the strongest legal evidence. Cardiff and Vale’s November 2026 NHS directory entry confirms CF14 4HH; the conflicting invalid postcode in a standing-orders document was rejected. SJD’s latest audited 2025 accounts confirm Santa Rosa 39–57 in the PCCB building; a website legal-notice discrepancy was rejected. Padova’s current official registered-office footer confirms Via Giustiniani 2, matching its statute; an unsigned template showing number 1 was rejected. Singapore’s current official ACRA data identifies KKH’s corporate registered office and updated building name, distinct from its clinical hospital.

US Census address-range locations were used for two verified US legal addresses after exact street/city/state/postcode matches; these are address interpolation points, not entrance guarantees. The Cardiff point is the verified postcode unit, with precision retained in the private evidence record. Parent-campus coordinates are not replaced with city centroids.

Supporting evidence is retained privately under `registered-offices-2026-12-01-batch05`.

## Batch 6

Added EMERGENCY’s Milan legal office for Entebbe, ARNAS Civico’s Palermo parent-office campus for Di Cristina, Region Hovedstaden’s Hillerød office for Rigshospitalet and HUS-yhtymä’s legal street/postal address. Legal postal routing is retained where different from the physical campus postcode. Pins use the verified parent address or named parent-office campus; no city centroids or transport stops were substituted. Denmark’s announced January 2027 regional merger has not been applied ahead of its effective date.

Supporting legal and coordinate evidence is retained privately under `registered-offices-2026-12-01-batch06`.

## Batch 7

Added Nicklaus’s legal parent Miami Children’s Health System from its 2026 Florida registered-office filing; Filatov’s own legal public institution from its explicit accounting-policy legal address; OHSU’s statutory corporate principal office from its formal Oregon market-oversight legal-entities filing; and Västra Götalandsregionen’s legal Regionens Hus postal address with the named parent council office mapped. OHSU’s lapsed LEI is corroborative only; the formal primary filing supplies the legal-office evidence. Unrelated fundraising entities were excluded.

Supporting evidence is retained privately under `registered-offices-2026-12-01-batch07`.

## Batch 8

Added Boston Children’s and Gillette after directly checking their current state corporate registers in the browser. Massachusetts confirms the hospital corporation’s principal office at 300 Longwood Avenue; Minnesota explicitly confirms Gillette’s registered office at 200 E University Avenue, active and in good standing with renewal due December 2027.

Added Corewell’s registered legal address with a campus-level point at its verified Corewell Health Place office complex. Its official campus map links Building A (100 Corewell Drive) and Building B (648 Monroe Avenue); the address-matched Building B point represents that office campus, not the exact Building A entrance. The unrelated 100 Michigan Street hospital and road-only Fairbanks candidates were rejected.

Supporting evidence is retained privately under `registered-offices-2026-12-01-batch08`. California’s registry required a CAPTCHA and Pennsylvania’s registry blocked access; neither barrier was bypassed, and those unresolved addresses were not published from stale records alone.

## Batch 9 — 2 December 2026

Added Region Stockholm’s legal parent office for Astrid Lindgren Children’s Hospital. The hospital’s official invoicing information identifies the same regional legal entity; a formal 2025 government-filed letter supplies its legal seat, registration number and current street/postal routing. The pin uses an exact house-number point at Lindhagensgatan 98. The old Hantverkargatan address and the hospital’s clinical-campus address were not used as the current parent office. Supporting evidence remains private under `registered-offices-2026-12-02-batch09`. There are now 74 published offices and 31 institutional listings still requiring verification.

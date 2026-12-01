# SAMPLE_FILE_ANALYSIS.md

Files reviewed (read-only): `carriers_full_details_run_20261030_1821.xlsx` and `safer_lead_priority_2026111617211.xlsx`.

## CarrierSource workbook
| Sheet | Rows | Columns | Notes |
|---|---|---|---|
| Summary | 279 | 74 | One row per carrier. Company, USDOT #, MC #, address, fleet, equipment, authority, safety summary, scores, talking points, profile URL |
| Reviews | 34 | 14 | 30 carriers; review text, ratings, lane |
| Insurance | 265 | 7 | Insurer, limit, policy number, effective date |
| Safety (BASIC) | 1,395 | 8 | ~5 category rows per carrier |
| Outreach Tracker | 279 | 10 | Empty CRM-style sheet (status "Not called"); superseded by this CRM, kept only as raw data |

- Linking key between sheets: **USDOT #**.
- MC format: `MC` + 6–8 digits; one row holds an `FF`-prefixed number.
- Always empty in this sample: Phone, Email, Street, Listing Lane Info.
- Dates: `05/14/2024` and `October 10, 2026` styles both appear.
- Source scores present: Lead Priority (A/B), Lead Score.

## SAFER workbook
| Sheet | Rows | Notes |
|---|---|---|
| Prioritized Leads / All MCs | 1,379 each | Same 40 columns; different views of the processed list |
| Rejects | 118 | Out-of-service or not a carrier |
| Not Found - Errors | 329 | No carrier data returned |
| Summary, Scoring Rules, Config | small | Run statistics and the scoring model used |

- 1,050 records retrieved; 284 technical errors (network); 33 not found; 12 invalid inputs (e.g. `"MC"`, `"#"`, `FF063014`).
- 1,367 distinct MCs; 12 rows lack a valid MC.
- 329 rows have no USDOT number.
- Phone numbers present for 1,048 of 1,050 retrieved carriers, in `(443) 208-3190` style.
- Source tiers: Tier 2 (926), Tier 3 (6), Reject (118).
- Company names are ALL CAPS. Two different carriers share one name.

## Cross-file check
No MC or USDOT numbers overlap between the two files, so merge/matching cannot be tested with this pair.

## Consequences for the build
See "design drivers" in DATABASE_SCHEMA.md. Import mapping will not be finalized until Stage 9, when a matching pair of real files is available.

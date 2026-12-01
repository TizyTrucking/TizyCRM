# DATABASE_SCHEMA.md — Tizy Trucking LLC CRM

**Status:** Version 1.0 — finalized proposal, informed by the two real sample files.
**Not yet applied.** No migration is run until you approve this document (Stage 2).

## 1. Conventions
- PostgreSQL. Primary keys are UUIDs. Every table has `created_at`, `updated_at`; most have `created_by`.
- Business records are **never hard-deleted** (carriers, calls, assignments, follow-ups). They are archived or ended.
- Names are `snake_case`. Admin-editable lists (outcomes, statuses, tags, equipment) are **tables, not hard-coded enums**.
- Row-level security (RLS) is ON for every table that holds business data.

## 2. What the sample files taught us (design drivers)
| Finding | Design response |
|---|---|
| CarrierSource file is a **5-sheet workbook** (Summary, Reviews, Insurance, Safety (BASIC), Outreach Tracker), linked by USDOT # | Imports are per-**sheet**; child tables for insurance, safety, reviews |
| Summary sheet has **74 columns** | Only core fields become real columns; everything else is kept in a per-import snapshot (JSON) |
| CarrierSource **phone/email are empty** for all 279 rows; SAFER has phones | Contacts mostly arrive through SAFER verification; contact info comes from multiple sources |
| MC values: `MC1622602`, `MC960977`, 8-digit variants, and `FF063014`-style numbers (freight-forwarder dockets) | Store docket **prefix + number** separately; FF is not treated as MC |
| SAFER `Processing Status`: SUCCESSFULLY RETRIEVED / **TECHNICAL ERROR (284)** / NOT FOUND (33) / INVALID INPUT (12) | Verification has distinct statuses; **technical errors are retryable, never "unverified"** |
| SAFER workbook repeats the same records on several sheets (Prioritized Leads, All MCs, Rejects, Not Found) | Importer asks which sheet is authoritative; other sheets are treated as views and flagged to avoid double-import |
| Two different carriers share the name `STRAIGHT PATH TRUCKING LLC` (different MC and DOT) | Confirms: **never merge on name** |
| Formats differ: dates `05/14/2024` vs `October 10, 2026`; names ALL CAPS vs Title Case; phone `(443) 208-3190` | Per-field parsers and normalized comparison columns |
| Sources include their own scores/tiers (`Lead Priority A/B`, `Lead Score`, `Priority Tier`, `Total Score`) | Stored as **source attributes**, labelled with source. The CRM does not invent its own scoring |
| CarrierSource includes text like Personal Opener, Pain Points, Pitch Hooks | Stored as talking points shown to employees in the profile panel |
| Sample files have **zero MC/DOT overlap** | Match-and-merge flow cannot be tested with these two files (see open item in PROGRESS.md) |

## 3. Tables

### A. Identity and access
| Table | Purpose / key columns |
|---|---|
| `profiles` | One per internal user: `id` (= auth user id), `full_name`, `role_id`, `is_active`, `theme`, `timezone` |
| `roles` | admin, manager, employee (fixed system roles) |
| `permissions` | Named capabilities, e.g. `leads.assign`, `leads.transfer`, `imports.upload`, `audit.view` |
| `role_permissions` | Default permissions per role (Admin can edit) |
| `user_permission_overrides` | Per-user grant/deny, e.g. "this Manager may transfer leads". Records who granted it and when |
| `carrier_portal_accounts` | Carrier Portal logins. Separate from `profiles` so portal users can never be mistaken for staff |

### B. Carriers (the central record)
| Table | Purpose / key columns |
|---|---|
| `carriers` | `legal_name`, `dba_name`, `normalized_name`, `docket_prefix` (MC/MX/FF), `docket_number`, `usdot_number`, `entity_type`, `usdot_status`, `authority_status`, `authority_since`, `operation_type`, `power_units`, `drivers`, `mcs150_date`, address fields, `website`, `lead_category_id`, `lead_status_id`, `verification_status`, `last_verified_at`, `first_seen_batch_id`, `archived_at` |
| `carrier_contacts` | Many per carrier: `name`, `role`, `phone_raw`, `phone_e164`, `email`, `is_primary`, `source_id` |
| `equipment_types` | Admin-editable list (Dry Van, Reefer, Flatbed, …) |
| `equipment_aliases` | Maps source wording to an equipment type (e.g. "Hopper Bottom") so imports stay consistent |
| `carrier_equipment` | Carrier ↔ equipment type, optional `unit_count`, `source_id` |
| `carrier_lanes` | Many per carrier: `origin_city/state`, `destination_city/state`, `lane_source` |
| `carrier_insurance_policies` | `insurance_type`, `insurer`, `policy_limit`, `policy_number`, `effective_date`, `source_id` |
| `carrier_safety_basics` | Per carrier and category (Vehicle Maintenance, Unsafe Driving, HOS, …): violations, severe, OOS, measure, percentile, `as_of_batch_id` |
| `carrier_reviews` | Third-party review rows from CarrierSource |
| `carrier_talking_points` | Personal opener, pain points, pitch hooks (text), with source |
| `carrier_source_snapshots` | **Full original data per import**: `carrier_id`, `batch_id`, `sheet_name`, `data` (JSON). Nothing from a file is discarded |
| `carrier_custom_fields` | Key/value fields promoted from snapshots or added by staff; `field_key`, `value`, `source_id` |
| `carrier_field_sources` | Provenance: which source and batch supplied each core field value, and when |
| `carrier_conflicts` | Existing value vs new value, field, batch, `status` (open / accepted / rejected), `resolved_by` |

**Matching and uniqueness (database-enforced)**
- Unique index on (`docket_prefix`, `docket_number`) where present.
- Unique index on `usdot_number` where present.
- Fuzzy index on `normalized_name` is for **suggestions only** — never an automatic merge.

### C. Lead categories and tags
`lead_categories` (Basic Filter-Based, Research-Based; one primary per carrier) · `research_tags` (editable) · `carrier_tags` (many per carrier; records who applied it and from which batch).

### D. Imports and verification
| Table | Purpose / key columns |
|---|---|
| `data_sources` | CarrierSource, SAFER, Manual Research, future sources; `adapter_key`, `adapter_version` |
| `import_batches` | One per uploaded file: `source_id`, `file_name`, `file_hash` (SHA-256), `storage_path`, `lead_category_id`, `status`, counts (new / existing / conflict / invalid), `via` (manual / api), `idempotency_key`, `uploaded_by`, `started_at`, `finished_at` |
| `import_sheets` | Sheet name, role (`primary` / `child` / `ignored`), row count |
| `import_rows` | `batch_id`, `sheet_id`, `row_number`, `raw` (JSON), `normalized` (JSON), `match_result` (new / existing / conflict / invalid / skipped), `carrier_id`, `row_hash` |
| `import_errors` | Row-level reasons (e.g. unsupported MC format `"#"`, missing identifier) |
| `mapping_templates` | Saved column mappings per source, reused on the next upload |
| `safer_verifications` | `carrier_id` (nullable if unmatched), `batch_id`, `mc_as_submitted`, `processing_status` (retrieved / not_found / technical_error / invalid_input), `qualification_status` (pass / reject / unknown), `reject_reason`, `retrieved_at`, `is_retryable`, `snapshot` (JSON) |

`carriers.verification_status` is a **summary** of the newest `safer_verifications` row: `verified`, `rejected`, `not_found`, `needs_retry`, `invalid_input`, `never_checked`.

### E. Assignments
`lead_assignments`: `carrier_id`, `employee_id`, `assigned_by`, `assigned_at`, `ended_at`, `ended_by`, `reason`, `batch_ref` (for bulk).
A **partial unique index** allows only one open assignment (`ended_at IS NULL`) per carrier. Ended rows are the history — no separate history table needed. Every change also writes to `activity_log`.

### F. Calls, statuses, follow-ups, tasks
| Table | Purpose |
|---|---|
| `call_outcomes`, `lead_statuses` | Admin-managed lists |
| `call_logs` | Append-only: `carrier_id`, `employee_id`, `called_at`, `outcome_id`, `carrier_response`, `notes`, `next_action`. Corrections are new entries, not overwrites |
| `lead_status_history` | Status changes with actor and time |
| `follow_ups` | `carrier_id`, `employee_id`, `due_at`, `status` (upcoming / due_today / overdue / completed / missed), `attempt_number`, `reason`, `source_call_id`, `completed_at` |
| `followup_rules` | Allowed intervals, max attempts, overdue rules |
| `tasks` | Assigned work: `assigned_to`, `assigned_by`, `due_at`, `status` |

`due_today` / `overdue` are calculated from `due_at` and the current time rather than stored as stale labels.

### G. Notifications and email (no duplicate sends)
| Table | Purpose |
|---|---|
| `notification_events` | One row per real-world event, with a **unique `dedupe_key`** such as `followup:<id>:overdue:<due_at>`. Inserting the same event twice is rejected by the database |
| `notifications` | In-app items shown to a user, with read state |
| `notification_deliveries` | Per channel (in-app / email): `provider`, `provider_message_id`, `status`, `attempts`, `sent_at`, `error` — the delivery log |
| `notification_preferences` | Per-user channel and frequency choices |

### H. Targets and reports
`targets` (metric, period, employee or team, value). Reports are **calculated** by SQL views or queries over `call_logs`, `follow_ups`, assignments, and carriers — not stored copies that can drift.

### I. Audit trail
`activity_log` (append-only): `actor_id`, `actor_role`, `action`, `category`, `entity_type`, `entity_id`, `carrier_id`, `before` / `after` (JSON), `created_at`.
RLS: **Admin** sees everything. **Manager** sees categories `import`, `carrier`, `assignment`, `call`, `followup`, `tag`, and `team`; not `permission`, `user_admin`, or `security`. Employees have no audit access. Nobody can edit or delete rows.

### J. Future automation (structure only, nothing built)
`api_clients` (name, hashed key, scopes, active flag) · `ingestion_jobs` (`idempotency_key` unique, source, `file_hash`, status, attempts, error) · `automation_job_logs`.
Automation and manual upload feed the **same** `import_batches` pipeline.

### K. Carrier Portal and calculator (structure only)
`carrier_portal_accounts` · `portal_company_profiles` · `portal_trucks` · `calculator_runs` (`account_id`, `calculator_version`, `inputs` JSON, `outputs` JSON, `created_at`).
No formulas or sample results exist. When you provide the calculator, its exact inputs and outputs are stored unchanged. Portal accounts are **not** auto-linked to CRM carriers.

## 4. How role-based security is enforced
1. **Server layer:** every endpoint checks identity, role, and permission (including per-user overrides) before any query.
2. **Database RLS:**
   - Employee: carriers only via an open `lead_assignments` row for them; own calls, follow-ups, tasks, targets and performance only.
   - Manager: all carriers; imports, tags, categories; no initial assignments unless permitted.
   - Admin: full.
   - Portal user: only rows with their `account_id`.
3. Tests will deliberately attempt cross-user access by changing IDs in URLs and requests.

## 5. Scale notes
- Sample volumes are small (279 and 1,379 rows). Raw rows and JSON snapshots are the biggest storage consumers; the original file is kept in file storage and old `import_rows` can be trimmed by a retention setting.
- Rough guide: tens of thousands of carriers with snapshots can approach the Supabase Free 500 MB limit. Plan the Pro upgrade before real data.
- Indexes: carrier lookup keys, `lead_assignments(employee_id)` where open, `follow_ups(employee_id, due_at)`, `call_logs(carrier_id, called_at)`, `import_rows(batch_id)`.

## 6. Open design choices (none blocking)
- Phone normalization (E.164) assumes US numbers initially.
- Which SAFER sheet is authoritative will be confirmed against a real matching pair of files in Stage 9.

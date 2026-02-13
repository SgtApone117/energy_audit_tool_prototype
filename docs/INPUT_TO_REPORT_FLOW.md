# How Audit Input Data Feeds Report Generation

This document describes how the **INPUT** layer (audit form data) flows into **report generation** in the energy audit tool. No report generation is implemented yet; this is the intended data flow when you add it.

## 1. Input layer (current)

- **State**: `AuditData` lives in React state inside `AuditProvider` (see `lib/audit-context.tsx`).
- **Persistence**: Optional localStorage via `lib/audit-storage.ts` (no database required).
- **Schemas**: TypeScript types in `lib/audit-types.ts`; runtime validation with Zod in `lib/audit-schemas.ts`.
- **Sections**: Fixed sections defined by `AuditSection` and `AUDIT_SECTIONS`: Building Metadata, Utility Bills, Building Envelope, HVAC, Lighting, Plug Loads, Domestic Hot Water, Controls & Automation, Concerns.
- **Completion**: Per-section and overall completion percentages come from `lib/audit-completion.ts` and are exposed as `sectionCompletion` and `overallCompletion` from `useAudit()`.

## 2. Intended flow into reports

```
┌─────────────────┐     ┌──────────────────────┐     ┌─────────────────┐     ┌──────────────┐
│  AuditData      │────▶│  RecommendationEngine │────▶│  RefineData     │────▶│  Report      │
│  (input state)  │     │  (lib/...)           │     │  (measures,     │     │  (PDF/draft) │
│                 │     │  + EUI calculator   │     │   notes)        │     │              │
└─────────────────┘     └──────────────────────┘     └─────────────────┘     └──────────────┘
```

### Step 1: AuditData (input)

- Single source of truth for the audit: property, dimensions, occupancy, utility bills, envelope, HVAC, lighting, plug loads, DHW, controls, concerns, media.
- Used by:
  - **EUI calculator** (`lib/eui-calculator.ts`) – uses `utilityBaseline`, `buildingMetadata.dimensions`, etc.
  - **Recommendation engine** (`lib/recommendation-engine.ts`) – uses envelope, HVAC, lighting, utility data to generate ECMs (recommended measures).

### Step 2: Recommendation engine → RefineData

- The recommendation engine (or a similar service) takes `AuditData` and produces **ECMs** (energy conservation measures): name, savings, cost, rebate, payback, priority.
- These become the **recommended measures** in `RefineData` (Refine tab). Users can edit, decline, or add notes.
- `RefineData` is also stored in context (`refineData`, `setRefineData`) and can be persisted alongside or derived from the same localStorage key if you choose.

### Step 3: RefineData + ReportDraft → Report

- **RefineData**: Final list of recommended measures, declined measures (with reasons), and audit notes.
- **ReportDraft** (`ReportDraft` in `audit-types.ts`): Editable report text (summary intro, per-measure descriptions, notes, footnotes). Display/PDF only; does not affect calculations.
- **Report generation** (when you implement it):
  - **Inputs**: `AuditData` (for building summary, EUI, baseline), `RefineData` (measures and notes), `ReportDraft` (narrative text).
  - **Output**: Rendered report (e.g. React view + jsPDF or similar for PDF).

So:

- **AuditData** = what was collected in the INPUT tabs.
- **RefineData** = what the engine recommended + what the user refined (accept/decline/notes).
- **ReportDraft** = narrative text for the report.
- **Report** = final document built from all three.

## 3. Using input data in report code (later)

When you add report generation:

1. Read `auditData` and `refineData` from `useAudit()` (or from persisted storage keyed by `jobId`).
2. Use `auditData.buildingMetadata`, `auditData.utilityBaseline` (and any EUI results you store) for the **building summary** and **baseline performance** sections.
3. Use `refineData.recommendedMeasures` for the **recommended measures** section; use `refineData.declinedMeasures` and `refineData.notes` if you show those in the report.
4. Use `reportDraft` for executive summary, measure descriptions, and footnotes.
5. Optionally re-run the recommendation engine or EUI calculator from `auditData` at report time if you need fresh numbers instead of storing them in state.

## 4. Summary

| Layer       | Data           | Where it lives              | Feeds into                          |
|------------|----------------|-----------------------------|-------------------------------------|
| INPUT      | `AuditData`    | React state / localStorage  | EUI, recommendation engine, report   |
| REFINE     | `RefineData`   | React state                 | Report (measures, notes)           |
| REPORT     | `ReportDraft`  | React state                 | Report (narrative only)             |
| (future)   | Report output  | PDF / view                  | Built from AuditData + RefineData + ReportDraft |

All report generation can be driven from these three data structures; no database is required for the input or report draft state.

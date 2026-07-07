1. General Rules
Never jump between modules.
Finish one module completely before moving to the next.
No temporary code.
No duplicate logic.
No shortcuts.
Every module must follow exactly the same architecture.
Every feature must be production-ready before marking the module complete.

2. Standard Module Architecture

Every module must have the following structure.

types/
    xxx.ts

constants/
    xxx.ts

services/
    xxxService.ts

postingEngine/
    postXxx.ts

components/
    XxxEntry.tsx
    XxxSummary.tsx
    XxxTable.tsx

app/
    xxx/
        page.tsx

The page.tsx file should only orchestrate the module.

Business logic should never accumulate inside page.tsx.

3. Responsibilities
page.tsx

Responsible only for

State
Loading data
Calling posting engine
Passing props
Layout

No calculations.

No duplicate code.

No filtering logic.

No sorting logic.

No validation logic.

Entry Component

Responsible only for

Form
Validation
Save
Edit
Clear

No calculations.

Summary Component

Responsible only for displaying KPIs.

No calculations.

All calculations must come from calculation utilities.

Table Component

Responsible only for

Search
Filter
Sort
Edit button
Delete button

No posting logic.

Service Layer

Contains only CRUD.

create()

update()

delete()

exists()

Nothing else.

Posting Engine

Contains only business posting.

create()

update()

delete()

Responsible for

Ledger
Assets
Business
Investments
Dashboard

Any transaction affecting another module must go through Posting Engine.

Never update multiple modules directly inside page.tsx.

Calculation Utilities

Every calculation must be centralized.

Examples

calculateAssetSummary()

calculateBusinessSummary()

calculateInvestmentSummary()

calculateDashboard()

calculateNetWorth()

No component should calculate totals itself.

4. Validation Rules

Validation belongs only inside Entry Component.

Examples

Required fields

Duplicate names

Negative values

Invalid dates

Status checks

Never inside services.

5. Data Flow

Every save should follow

Entry

↓

Validation

↓

Service

↓

Posting Engine

↓

Calculation Utilities

↓

UI Refresh

Never bypass Posting Engine.

6. UI Standards

Every module should have identical layout.

Summary

↓

Table

↓

Action Button

↓

Entry Form (Hidden)


Entry Form should appear only when

Add

Edit

Never visible by default.

7. Naming Standards

Use consistent names everywhere.

Example

openingValue

currentValue

createdAt

updatedAt

status

notes

Never mix

openingBalance

openingAmount

value

etc.

8. Completion Checklist

A module is complete only when

✓ CRUD complete

✓ Validation complete

✓ Search complete

✓ Filters complete

✓ Sorting complete

✓ Posting Engine complete

✓ Dashboard updates

✓ Ledger updates

✓ Asset updates

✓ Business updates

✓ Investment updates

✓ Delete works

✓ Edit works

✓ Calculations centralized

✓ No duplicate code

✓ UI finalized

Only after this checklist is fully complete do we move to the next module.

9. Development Order

Modules will be completed in this exact order.

1. Assets ✅

2. Investments ✅

3. Business

4. Transactions

5. Posting Engine

6. Ledger

7. Dashboard

8. Reports

9. Settings

10. Final Testing

11. Release v1.0


10. Communication Rules
Do not explain theory unless asked.
Give one implementation step at a time.
Always specify:
File name
Function name
Exact location
What to replace
What to add
Assume previous steps are completed.
Stay on the current module until it is 100% complete.

New Working Rules
✅ You upload the file.
✅ I review it.
✅ If <20% changes → exact replacements.
✅ If >20% changes → I rewrite the entire file.
✅ No architecture explanations unless you ask.
✅ No repeating previous decisions.
✅ No asking the same questions again.
✅ Assume all previous decisions are final.

For PWM, my job is now to deliver code, not discuss how to write it.

We'll continue exactly the way we did for Assets, Investments, and Business.
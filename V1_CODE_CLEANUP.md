# PWM V1 Code Cleanup

PWM V2 now uses Supabase repositories and database RPC functions for all persistent financial operations.

## Obsolete V1 candidates

The cleanup script checks and may remove:

- `src/controllers/assetMasterController.ts`
- `src/controllers/liabilityController.ts`
- `src/controllers/transactionController.ts`
- `src/controllers/dueController.ts`
- `src/postingEngine/replayTransactions.ts`
- `src/postingEngine/postTransaction.ts`
- `src/postingEngine/recalculateLedger.ts`
- `src/core/crud.ts`

## Retained production logic

The following remain necessary:

- `src/postingEngine/validateTransaction.ts`
- `src/utils/transactionRules.ts`
- `src/utils/dueCalculations.ts`
- Supabase repositories
- TypeScript types
- Catalog constants
- UI components
- SQL migrations

## Safety design

The removal script scans every TypeScript and JavaScript file outside the candidate group.

When any production source file still refers to a candidate module, the script stops before deleting anything and prints the exact file and line.

## Database safety

Removing obsolete source files does not delete:

- Supabase tables
- Auth users
- Assets
- Liabilities
- Transactions
- Ledger entries
- Dues
- SQL migration history

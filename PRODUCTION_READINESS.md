# PWM Production Readiness

## Confirmed development routes to remove

- `src/app/supabase-assets-test`
- `src/app/supabase-dues-test`
- `src/app/supabase-liabilities-test`
- `src/app/supabase-test`
- `src/app/supabase-transactions-test`
- `src/app/v1-migration`
- `src/app/auth/account`

The current account menu replaces the old `/auth/account` test page.

## Routes that must remain

- `/`
- `/auth/login`
- `/auth/sign-up`
- `/auth/forgot-password`
- `/auth/callback`
- `/auth/update-password`

## Files not deleted automatically

The cleanup script deliberately does not remove:

- `src/controllers`
- `src/postingEngine`
- V1 utility functions
- LocalStorage support files
- Supabase repositories
- SQL migrations

Those files will be removed only after the audit confirms that the working application has no imports or runtime references to them.

## Safe order

1. Commit the current working PWM version.
2. Run `scripts/remove-development-routes.ps1`.
3. Run `scripts/audit-production-readiness.ps1`.
4. Run `npm run build`.
5. Open every remaining production route.
6. Review `production-audit.txt`.
7. Remove unused V1 files in the next cleanup batch.
8. Create a fresh Supabase production project.
9. Run SQL migrations in numerical order.
10. Deploy the Next.js frontend with production environment variables.

## Data safety

Removing Next.js test routes does not delete Supabase rows.

The current Supabase development project and its trial records remain unchanged. The future production Supabase project will start empty.

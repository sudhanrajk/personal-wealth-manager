PWM V2 Batch 10D.2 - Remove Obsolete V1 Code

FILES
- scripts/remove-unused-v1-code.ps1
- scripts/verify-production-source.ps1
- V1_CODE_CLEANUP.md

ORDER

1. Commit Batch 10D.1.
2. Extract this ZIP into the project root.
3. Run:

   powershell -ExecutionPolicy Bypass -File .\scripts\remove-unused-v1-code.ps1

4. If references are printed, stop and send those lines for review.
5. If no references are found, type REMOVE.
6. Run:

   powershell -ExecutionPolicy Bypass -File .\scripts\audit-production-readiness.ps1

7. Run:

   powershell -ExecutionPolicy Bypass -File .\scripts\verify-production-source.ps1

8. Run:

   npm run build

9. Test the complete PWM application.
10. Commit and push.

The script retains validateTransaction.ts because Supabase repositories still use it.

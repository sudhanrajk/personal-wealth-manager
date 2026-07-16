$ErrorActionPreference = "Stop"

$ProjectRoot = Split-Path -Parent $PSScriptRoot
Set-Location $ProjectRoot

if (-not (Test-Path "package.json")) {
    throw "package.json was not found. Run this script only inside the PWM project."
}

$CandidateFiles = @(
    "src/controllers/assetMasterController.ts",
    "src/controllers/liabilityController.ts",
    "src/controllers/transactionController.ts",
    "src/controllers/dueController.ts",

    "src/postingEngine/replayTransactions.ts",
    "src/postingEngine/postTransaction.ts",
    "src/postingEngine/recalculateLedger.ts",

    "src/core/crud.ts"
)

$ExistingCandidates = @(
    $CandidateFiles |
        Where-Object { Test-Path $_ }
)

Write-Host ""
Write-Host "PWM V1 Code Cleanup" -ForegroundColor Cyan
Write-Host "Project: $ProjectRoot"
Write-Host ""

if ($ExistingCandidates.Count -eq 0) {
    Write-Host "No listed V1 files were found. Nothing to remove." -ForegroundColor Green
    exit 0
}

$CandidateAbsolutePaths = @{}

foreach ($Candidate in $ExistingCandidates) {
    $Resolved = (Resolve-Path $Candidate).Path
    $CandidateAbsolutePaths[$Resolved.ToLowerInvariant()] = $true
}

$SourceFiles = @(
    Get-ChildItem `
        -Path "src" `
        -Recurse `
        -File `
        -Include "*.ts", "*.tsx", "*.js", "*.jsx" `
        -ErrorAction SilentlyContinue
)

$ExternalSourceFiles = @(
    $SourceFiles |
        Where-Object {
            -not $CandidateAbsolutePaths.ContainsKey(
                $_.FullName.ToLowerInvariant()
            )
        }
)

$ImportPatterns = @(
    "assetMasterController",
    "liabilityController",
    "transactionController",
    "dueController",
    "replayTransactions",
    "postTransaction",
    "recalculateLedger",
    "core/crud"
)

$ExternalReferences = @()

foreach ($Pattern in $ImportPatterns) {
    $Matches = @(
        $ExternalSourceFiles |
            Select-String `
                -Pattern $Pattern `
                -SimpleMatch `
                -ErrorAction SilentlyContinue
    )

    foreach ($Match in $Matches) {
        $RelativePath = $Match.Path.Replace(
            $ProjectRoot + "\",
            ""
        )

        $ExternalReferences += (
            "${RelativePath}:$($Match.LineNumber): " +
            $Match.Line.Trim()
        )
    }
}

$ExternalReferences = @(
    $ExternalReferences |
        Sort-Object -Unique
)

if ($ExternalReferences.Count -gt 0) {
    Write-Host "Cleanup stopped." -ForegroundColor Red
    Write-Host ""
    Write-Host "Production source files still reference the V1 code:" -ForegroundColor Yellow

    foreach ($Reference in $ExternalReferences) {
        Write-Host "  $Reference"
    }

    Write-Host ""
    Write-Host "Nothing was deleted."
    Write-Host "Copy these references and send them for review."
    exit 1
}

Write-Host "No production imports or references to the candidate V1 files were found." -ForegroundColor Green
Write-Host ""
Write-Host "The following files will be removed:" -ForegroundColor Yellow

foreach ($Candidate in $ExistingCandidates) {
    Write-Host "  - $Candidate"
}

Write-Host ""
Write-Host "The following files are intentionally retained:" -ForegroundColor Cyan
Write-Host "  - src/postingEngine/validateTransaction.ts"
Write-Host "  - src/utils/transactionRules.ts"
Write-Host "  - src/utils/dueCalculations.ts"
Write-Host "  - src/data/supabase/*"
Write-Host "  - src/types/*"
Write-Host "  - src/constants/*"
Write-Host "  - supabase/migrations/*"
Write-Host ""

$Confirmation = Read-Host "Type REMOVE to delete the obsolete V1 files"

if ($Confirmation -cne "REMOVE") {
    Write-Host "Cleanup cancelled. Nothing was deleted." -ForegroundColor Yellow
    exit 0
}

foreach ($Candidate in $ExistingCandidates) {
    Remove-Item -Path $Candidate -Force
    Write-Host "Removed: $Candidate" -ForegroundColor Green
}

$FoldersToRemoveWhenEmpty = @(
    "src/controllers",
    "src/core"
)

foreach ($Folder in $FoldersToRemoveWhenEmpty) {
    if (-not (Test-Path $Folder)) {
        continue
    }

    $RemainingItems = @(
        Get-ChildItem `
            -Path $Folder `
            -Force `
            -ErrorAction SilentlyContinue
    )

    if ($RemainingItems.Count -eq 0) {
        Remove-Item -Path $Folder -Force
        Write-Host "Removed empty folder: $Folder" -ForegroundColor Green
    }
}

Write-Host ""
Write-Host "V1 code cleanup completed." -ForegroundColor Green
Write-Host ""
Write-Host "Next commands:"
Write-Host "  powershell -ExecutionPolicy Bypass -File .\scripts\audit-production-readiness.ps1"
Write-Host "  npm run build"


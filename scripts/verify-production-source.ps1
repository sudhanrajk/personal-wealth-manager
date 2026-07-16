$ErrorActionPreference = "Stop"

$ProjectRoot = Split-Path -Parent $PSScriptRoot
Set-Location $ProjectRoot

if (-not (Test-Path "package.json")) {
    throw "package.json was not found."
}

Write-Host ""
Write-Host "PWM Production Source Verification" -ForegroundColor Cyan
Write-Host ""

$Checks = @(
    @{
        Name = "LocalStorage references"
        Pattern = "localStorage"
    },
    @{
        Name = "V1 controller references"
        Pattern = "assetMasterController|liabilityController|transactionController|dueController"
    },
    @{
        Name = "V1 replay references"
        Pattern = "replayTransactions|postTransaction|recalculateLedger"
    }
)

$SourceFiles = @(
    Get-ChildItem `
        -Path "src" `
        -Recurse `
        -File `
        -Include "*.ts", "*.tsx", "*.js", "*.jsx" `
        -ErrorAction SilentlyContinue
)

$HasBlockingMatches = $false

foreach ($Check in $Checks) {
    $Matches = @(
        $SourceFiles |
            Select-String `
                -Pattern $Check.Pattern `
                -ErrorAction SilentlyContinue
    )

    if ($Matches.Count -eq 0) {
        Write-Host "[PASS] $($Check.Name)" -ForegroundColor Green
        continue
    }

    $HasBlockingMatches = $true

    Write-Host "[REVIEW] $($Check.Name)" -ForegroundColor Yellow

    foreach ($Match in $Matches) {
        $RelativePath = $Match.Path.Replace(
            $ProjectRoot + "\",
            ""
        )

        Write-Host (
            "  ${RelativePath}:$($Match.LineNumber): " +
            $Match.Line.Trim()
        )
    }
}

$TrackedSecretFiles = @(
    git ls-files |
        Where-Object {
            $_ -match '(^|/)\.env($|\.)' -and
            $_ -ne ".env.example"
        }
)

if ($TrackedSecretFiles.Count -eq 0) {
    Write-Host "[PASS] No tracked environment secret files" -ForegroundColor Green
} else {
    $HasBlockingMatches = $true

    Write-Host "[FAIL] Tracked environment files found:" -ForegroundColor Red

    foreach ($File in $TrackedSecretFiles) {
        Write-Host "  $File"
    }
}

$RequiredFiles = @(
    "src/app/page.tsx",
    "src/app/auth/login/page.tsx",
    "src/app/auth/sign-up/page.tsx",
    "src/app/auth/forgot-password/page.tsx",
    "src/app/auth/callback/route.ts",
    "src/app/auth/update-password/page.tsx",

    "src/data/supabase/assetRepository.ts",
    "src/data/supabase/liabilityRepository.ts",
    "src/data/supabase/transactionRepository.ts",
    "src/data/supabase/ledgerRepository.ts",
    "src/data/supabase/dueRepository.ts",

    "src/postingEngine/validateTransaction.ts"
)

$MissingRequiredFiles = @(
    $RequiredFiles |
        Where-Object { -not (Test-Path $_) }
)

if ($MissingRequiredFiles.Count -eq 0) {
    Write-Host "[PASS] Required production files are present" -ForegroundColor Green
} else {
    $HasBlockingMatches = $true

    Write-Host "[FAIL] Required production files are missing:" -ForegroundColor Red

    foreach ($File in $MissingRequiredFiles) {
        Write-Host "  $File"
    }
}

Write-Host ""

if ($HasBlockingMatches) {
    Write-Host "Source verification requires review." -ForegroundColor Yellow
    Write-Host "Do not create the production Supabase project until the listed items are resolved."
    exit 1
}

Write-Host "Source verification passed." -ForegroundColor Green
Write-Host "Run npm run build."


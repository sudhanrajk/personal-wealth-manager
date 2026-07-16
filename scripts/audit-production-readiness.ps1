$ErrorActionPreference = "Stop"

$ProjectRoot = Split-Path -Parent $PSScriptRoot
Set-Location $ProjectRoot

if (-not (Test-Path "package.json")) {
    throw "package.json was not found. Run this script only from the PWM project."
}

$ReportPath = Join-Path $ProjectRoot "production-audit.txt"

$SourceFiles = @(
    Get-ChildItem `
        -Path "src" `
        -Recurse `
        -File `
        -Include "*.ts", "*.tsx", "*.js", "*.jsx" `
        -ErrorAction SilentlyContinue
)

function Add-Section {
    param(
        [string]$Title,
        [string[]]$Lines
    )

    Add-Content -Path $ReportPath -Value ""
    Add-Content -Path $ReportPath -Value "============================================================"
    Add-Content -Path $ReportPath -Value $Title
    Add-Content -Path $ReportPath -Value "============================================================"

    if (-not $Lines -or $Lines.Count -eq 0) {
        Add-Content -Path $ReportPath -Value "None found."
        return
    }

    Add-Content -Path $ReportPath -Value $Lines
}

function Find-SourceMatches {
    param(
        [string]$Pattern
    )

    $Matches = @(
        $SourceFiles |
            Select-String `
                -Pattern $Pattern `
                -ErrorAction SilentlyContinue
    )

    return @(
        $Matches |
            ForEach-Object {
                "$($_.Path.Replace($ProjectRoot + '\', '')):$($_.LineNumber): $($_.Line.Trim())"
            }
    )
}

Set-Content -Path $ReportPath -Value "PWM PRODUCTION READINESS AUDIT"
Add-Content -Path $ReportPath -Value "Generated: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')"
Add-Content -Path $ReportPath -Value "Project: $ProjectRoot"

$TemporaryRoutes = @(
    "src/app/supabase-assets-test",
    "src/app/supabase-dues-test",
    "src/app/supabase-liabilities-test",
    "src/app/supabase-test",
    "src/app/supabase-transactions-test",
    "src/app/v1-migration",
    "src/app/auth/account"
)

$ExistingTemporaryRoutes = @(
    $TemporaryRoutes |
        Where-Object { Test-Path $_ }
)

Add-Section `
    -Title "1. TEMPORARY DEVELOPMENT ROUTES STILL PRESENT" `
    -Lines $ExistingTemporaryRoutes

Add-Section `
    -Title "2. LOCALSTORAGE REFERENCES" `
    -Lines (Find-SourceMatches -Pattern "localStorage")

Add-Section `
    -Title "3. IMPORTS OR REFERENCES TO V1 CONTROLLERS" `
    -Lines (Find-SourceMatches -Pattern "controllers[/\\]|saveAssetMaster|deleteAsset\(|saveLiability\(|deleteLiability\(|saveTransaction\(|deleteTransactionController|saveDueItem|deleteDueItem|settleDueItem")

Add-Section `
    -Title "4. V1 POSTING / REPLAY REFERENCES" `
    -Lines (Find-SourceMatches -Pattern "replayTransactions|postTransaction")

Add-Section `
    -Title "5. BROWSER ALERT CALLS" `
    -Lines (Find-SourceMatches -Pattern "\balert\s*\(")

Add-Section `
    -Title "6. ESLINT SUPPRESSIONS" `
    -Lines (Find-SourceMatches -Pattern "eslint-disable")

Add-Section `
    -Title "7. TODO OR FIXME COMMENTS" `
    -Lines (Find-SourceMatches -Pattern "TODO|FIXME")

$TrackedEnvironmentFiles = @(
    git ls-files |
        Where-Object {
            $_ -match '(^|/)\.env($|\.)' -and
            $_ -ne ".env.example"
        }
)

Add-Section `
    -Title "8. TRACKED ENVIRONMENT / SECRET FILES" `
    -Lines $TrackedEnvironmentFiles

$MigrationFiles = @(
    Get-ChildItem `
        -Path "supabase/migrations" `
        -File `
        -Filter "*.sql" `
        -ErrorAction SilentlyContinue |
        Sort-Object Name |
        ForEach-Object { $_.Name }
)

Add-Section `
    -Title "9. SUPABASE MIGRATIONS" `
    -Lines $MigrationFiles

$RepositoryFiles = @(
    Get-ChildItem `
        -Path "src/data/supabase" `
        -File `
        -Filter "*.ts" `
        -ErrorAction SilentlyContinue |
        Sort-Object Name |
        ForEach-Object { $_.Name }
)

Add-Section `
    -Title "10. SUPABASE REPOSITORIES" `
    -Lines $RepositoryFiles

$AuthRoutes = @(
    Get-ChildItem `
        -Path "src/app/auth" `
        -Directory `
        -ErrorAction SilentlyContinue |
        Sort-Object Name |
        ForEach-Object { $_.Name }
)

Add-Section `
    -Title "11. AUTH ROUTES" `
    -Lines $AuthRoutes

Add-Content -Path $ReportPath -Value ""
Add-Content -Path $ReportPath -Value "============================================================"
Add-Content -Path $ReportPath -Value "NEXT ACTION"
Add-Content -Path $ReportPath -Value "============================================================"
Add-Content -Path $ReportPath -Value "Run npm run build."
Add-Content -Path $ReportPath -Value "Review this report before deleting V1 controllers or posting-engine files."
Add-Content -Path $ReportPath -Value "Do not commit production-audit.txt; it is ignored by the supplied .gitignore addition."

Write-Host ""
Write-Host "Audit completed:" -ForegroundColor Green
Write-Host $ReportPath -ForegroundColor Cyan
Write-Host ""
Write-Host "Open production-audit.txt in VS Code."

$ErrorActionPreference = "Stop"

$ProjectRoot = Split-Path -Parent $PSScriptRoot
Set-Location $ProjectRoot

if (-not (Test-Path "package.json")) {
    throw "package.json was not found. Run this script only from the PWM project."
}

$FoldersToRemove = @(
    "src/app/supabase-assets-test",
    "src/app/supabase-dues-test",
    "src/app/supabase-liabilities-test",
    "src/app/supabase-test",
    "src/app/supabase-transactions-test",
    "src/app/v1-migration",
    "src/app/auth/account"
)

$ExistingFolders = @(
    $FoldersToRemove |
        Where-Object { Test-Path $_ }
)

Write-Host ""
Write-Host "PWM Development Route Cleanup" -ForegroundColor Cyan
Write-Host "Project: $ProjectRoot"
Write-Host ""

if ($ExistingFolders.Count -eq 0) {
    Write-Host "No temporary development routes were found." -ForegroundColor Green
    exit 0
}

Write-Host "The following temporary routes will be removed:" -ForegroundColor Yellow

foreach ($Folder in $ExistingFolders) {
    Write-Host "  - $Folder"
}

Write-Host ""
Write-Host "These routes contain only Supabase connection/CRUD tests, the V1 audit page, and the old Auth account test page."
Write-Host "The main PWM application, Auth login/reset pages, repositories, migrations, and financial data are not removed."
Write-Host ""

$Confirmation = Read-Host "Type REMOVE to continue"

if ($Confirmation -cne "REMOVE") {
    Write-Host "Cleanup cancelled. Nothing was deleted." -ForegroundColor Yellow
    exit 0
}

foreach ($Folder in $ExistingFolders) {
    Remove-Item -Path $Folder -Recurse -Force
    Write-Host "Removed: $Folder" -ForegroundColor Green
}

Write-Host ""
Write-Host "Temporary route cleanup completed." -ForegroundColor Green
Write-Host "Run: npm run build"

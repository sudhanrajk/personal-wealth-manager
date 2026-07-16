$ErrorActionPreference = "Stop"

$ProjectRoot = Split-Path -Parent $PSScriptRoot
Set-Location $ProjectRoot

$Files = @(
    "scripts/remove-unused-v1-code.ps1",
    "scripts/verify-production-source.ps1"
)

foreach ($File in $Files) {
    if (-not (Test-Path $File)) {
        throw "Missing file: $File"
    }

    $Content = Get-Content -Path $File -Raw

    $UpdatedContent = $Content.Replace(
        '$RelativePath:$($Match.LineNumber): ',
        '${RelativePath}:$($Match.LineNumber): '
    )

    if ($UpdatedContent -eq $Content) {
        Write-Host "No change needed: $File" -ForegroundColor Yellow
    } else {
        Set-Content -Path $File -Value $UpdatedContent -Encoding UTF8
        Write-Host "Fixed: $File" -ForegroundColor Green
    }
}

Write-Host ""
Write-Host "PowerShell scripts corrected." -ForegroundColor Green
Write-Host "Run the cleanup command again:"
Write-Host "powershell -ExecutionPolicy Bypass -File .\scripts\remove-unused-v1-code.ps1"

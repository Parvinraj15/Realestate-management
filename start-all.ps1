$ErrorActionPreference = "Stop"
$root = $PSScriptRoot

# Auto-detect JDK
if (-not $env:JAVA_HOME) {
    $jdk = Get-ChildItem "C:\Program Files\Java" -Directory -Filter "jdk-*" -ErrorAction SilentlyContinue |
        Sort-Object Name -Descending |
        Select-Object -First 1
    if ($jdk) {
        $env:JAVA_HOME = $jdk.FullName
    }
}

# Load optional local secrets from .env.local (ignored by git)
$envLocalPath = Join-Path $root ".env.local"
if (Test-Path $envLocalPath) {
    Get-Content $envLocalPath | ForEach-Object {
        if ($_ -match "^\s*([^#=]+?)\s*=\s*(.+?)\s*$") {
            [Environment]::SetEnvironmentVariable($matches[1], $matches[2], "Process")
        }
    }
}

Write-Host "Starting CrestView Realty Backend (Spring Boot)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$root\backend'; `$env:JAVA_HOME='$env:JAVA_HOME'; `$env:MAIL_PASSWORD='$env:MAIL_PASSWORD'; .\mvnw.cmd spring-boot:run `"-Dspring-boot.run.profiles=h2`""

Write-Host "Starting CrestView Realty Frontend (React)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$root\frontend'; `$env:HOST='0.0.0.0'; `$env:DANGEROUSLY_DISABLE_HOST_CHECK='true'; npm start"

$cfExe = Get-ChildItem "$env:LOCALAPPDATA\npm-cache\_npx" -Recurse -Filter "cloudflared.exe" -ErrorAction SilentlyContinue |
    Select-Object -First 1 -ExpandProperty FullName

if ($cfExe) {
    Write-Host "Starting Cloudflare Quick Tunnel for mobile sharing..." -ForegroundColor Cyan
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "& '$cfExe' tunnel --url http://localhost:3000"
} else {
    Write-Host "Tip: Run 'npx cloudflared tunnel --url http://localhost:3000' for a public mobile URL." -ForegroundColor Yellow
}

Write-Host "`nAll services launched in separate windows!" -ForegroundColor Green
Write-Host "Local URL: http://localhost:3000" -ForegroundColor Green

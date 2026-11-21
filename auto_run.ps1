param(
    [switch]$NoBrowser
)

$ErrorActionPreference = "Stop"
Set-Location -LiteralPath $PSScriptRoot

$backendProj = Join-Path $PSScriptRoot "QuanlyPhongtapGymFitnessClub.csproj"
$frontendDir = Join-Path $PSScriptRoot "frontend"
$frontendPkg = Join-Path $frontendDir "package.json"

Write-Host "=== PULSEFIT GYM CLUB - AUTO RUN ===" -ForegroundColor Cyan

if (-not (Test-Path -LiteralPath $backendProj)) {
    Write-Host "[LOI] Khong tim thay Backend project: $backendProj" -ForegroundColor Red
    exit 1
}
if (-not (Test-Path -LiteralPath $frontendPkg)) {
    Write-Host "[LOI] Khong tim thay Frontend package.json: $frontendPkg" -ForegroundColor Red
    exit 1
}

# Kiem tra trang thai SQL Server (SQLEXPRESS)
$sqlSvc = Get-Service -Name 'MSSQL$SQLEXPRESS' -ErrorAction SilentlyContinue
if ($sqlSvc -and $sqlSvc.Status -ne 'Running') {
    Write-Host "[CANH BAO] Dich vu SQL Server (MSSQL`$SQLEXPRESS) dang tat ($($sqlSvc.Status))." -ForegroundColor Yellow
    Write-Host "           Hay mo services.msc -> Start 'SQL Server (SQLEXPRESS)' neu API bao loi ket noi DB." -ForegroundColor Yellow
}

# Tu dong cai node_modules neu chua co
if (-not (Test-Path -LiteralPath (Join-Path $frontendDir "node_modules"))) {
    Write-Host "[INFO] Chua co node_modules, dang chay npm install..." -ForegroundColor Cyan
    Push-Location $frontendDir
    try {
        npm install
        if ($LASTEXITCODE -ne 0) { exit 1 }
    }
    finally {
        Pop-Location
    }
}

# Kiem tra cong 5089 / 3000 xem co dang bi chiem khong
$busyPorts = Get-NetTCPConnection -LocalPort 5089, 3000 -State Listen -ErrorAction SilentlyContinue
if ($busyPorts) {
    Write-Host "[CANH BAO] Cong 5089 hoac 3000 dang duoc su dung boi tien trinh khac:" -ForegroundColor Yellow
    $busyPorts | Select-Object LocalPort, OwningProcess | Format-Table -AutoSize
    Write-Host "Hay tat tien trinh cu truoc neu gap loi trung cong." -ForegroundColor Yellow
}

Write-Host "[1/3] Dang khoi dong Backend API (http://localhost:5089)..." -ForegroundColor Cyan
$pBack = Start-Process -FilePath "powershell" `
    -ArgumentList "-NoProfile", "-Command", "Set-Location -LiteralPath '$PSScriptRoot'; `$Host.UI.RawUI.WindowTitle = 'Backend API (5089)'; dotnet run --launch-profile http" `
    -WindowStyle Minimized -PassThru

Write-Host "[2/3] Dang khoi dong Frontend React (http://localhost:3000)..." -ForegroundColor Cyan
$pFront = Start-Process -FilePath "powershell" `
    -ArgumentList "-NoProfile", "-Command", "Set-Location -LiteralPath '$frontendDir'; `$Host.UI.RawUI.WindowTitle = 'Frontend React (3000)'; npm run dev" `
    -WindowStyle Minimized -PassThru

try {
    Add-Type -AssemblyName System.Net.Http
    $client = New-Object System.Net.Http.HttpClient
    $client.Timeout = [TimeSpan]::FromSeconds(2)

    $readyBack = $false
    $readyFront = $false
    Write-Host "[3/3] Dang cho Backend & Frontend san sang..." -ForegroundColor Cyan

    for ($i = 0; $i -lt 90; $i++) {
        if ($pBack.HasExited) { throw "Backend da thoat bat ngo (ExitCode=$($pBack.ExitCode))." }
        if ($pFront.HasExited) { throw "Frontend da thoat bat ngo (ExitCode=$($pFront.ExitCode))." }

        if (-not $readyBack) {
            try {
                $rB = $client.GetAsync("http://localhost:5089/swagger/v1/swagger.json").Result
                if ($rB.IsSuccessStatusCode) {
                    $readyBack = $true
                    Write-Host "  + Backend san sang tai: http://localhost:5089/swagger" -ForegroundColor Green
                }
            } catch {}
        }

        if (-not $readyFront) {
            try {
                $rF = $client.GetAsync("http://localhost:3000/").Result
                if ($rF.IsSuccessStatusCode) {
                    $readyFront = $true
                    Write-Host "  + Frontend san sang tai: http://localhost:3000" -ForegroundColor Green
                }
            } catch {}
        }

        if ($readyBack -and $readyFront) { break }
        Start-Sleep -Milliseconds 500
    }

    if (-not ($readyBack -and $readyFront)) {
        Write-Host "[CANH BAO] Het thoi gian cho khoi dong tu dong (Backend=$readyBack, Frontend=$readyFront)." -ForegroundColor Yellow
    }
    elseif (-not $NoBrowser) {
        Start-Process "http://localhost:3000"
    }

    Write-Host ""
    Write-Host "============================================================" -ForegroundColor Green
    Write-Host "  HE THONG DANG CHAY!" -ForegroundColor Green
    Write-Host "  >> Frontend App : http://localhost:3000" -ForegroundColor Cyan
    Write-Host "  >> Swagger API  : http://localhost:5089/swagger" -ForegroundColor Cyan
    Write-Host "  Nhan Ctrl + C trong cua so nay de dung ca Backend & Frontend." -ForegroundColor Yellow
    Write-Host "============================================================" -ForegroundColor Green

    while (-not $pBack.HasExited -and -not $pFront.HasExited) {
        Start-Sleep -Milliseconds 500
    }
}
finally {
    $ErrorActionPreference = "SilentlyContinue"
    Write-Host "`nDang dung Backend va Frontend..." -ForegroundColor Yellow
    if ($pFront -and (Get-Process -Id $pFront.Id -ErrorAction SilentlyContinue)) {
        cmd /c "taskkill /PID $($pFront.Id) /T /F >nul 2>&1"
    }
    if ($pBack -and (Get-Process -Id $pBack.Id -ErrorAction SilentlyContinue)) {
        cmd /c "taskkill /PID $($pBack.Id) /T /F >nul 2>&1"
    }
    Write-Host "Da dung toan bo server an toan." -ForegroundColor Green
}

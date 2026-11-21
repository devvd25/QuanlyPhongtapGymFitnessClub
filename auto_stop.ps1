$ErrorActionPreference = "SilentlyContinue"
Set-Location -LiteralPath $PSScriptRoot

Write-Host "=== PULSEFIT GYM CLUB - AUTO STOP ===" -ForegroundColor Cyan

$killedCount = 0
$killedPids = New-Object System.Collections.Generic.HashSet[int]

function Stop-TargetProcessTree {
    param(
        [int]$TargetPid,
        [string]$Reason
    )
    if ($TargetPid -le 0 -or $TargetPid -eq $PID -or $killedPids.Contains($TargetPid)) {
        return
    }
    $proc = Get-Process -Id $TargetPid -ErrorAction SilentlyContinue
    if (-not $proc) { return }

    Write-Host "  - Dang dung PID $TargetPid ($($proc.ProcessName)) [$Reason]..." -ForegroundColor Yellow
    cmd /c "taskkill /PID $TargetPid /T /F >nul 2>&1"
    [void]$killedPids.Add($TargetPid)
    $script:killedCount++
}

# 1. Dung cac tien trinh dang chiem cong 5089 (HTTP API), 7246 (HTTPS API), 3000 (Frontend Vite)
$ports = @(5089, 7246, 3000)
$conns = Get-NetTCPConnection -LocalPort $ports -State Listen -ErrorAction SilentlyContinue
foreach ($c in $conns) {
    Stop-TargetProcessTree -TargetPid $c.OwningProcess -Reason "Port $($c.LocalPort)"
}

# 2. Dung truc tiep file exe Backend neu con chay
Get-Process -Name "QuanlyPhongtapGymFitnessClub" -ErrorAction SilentlyContinue | ForEach-Object {
    Stop-TargetProcessTree -TargetPid $_.Id -Reason "Backend exe"
}

# 3. Dung cac cua so PowerShell / dotnet / vite cua du an neu con ton tai
Get-CimInstance Win32_Process -ErrorAction SilentlyContinue | Where-Object {
    $_.ProcessId -ne $PID -and (
        $_.CommandLine -like "*Backend API (5089)*" -or
        $_.CommandLine -like "*Frontend React (3000)*" -or
        $_.CommandLine -like "*QuanlyPhongtapGymFitnessClub.csproj*" -or
        $_.CommandLine -like "*QuanlyPhongtapGymFitnessClub.dll*" -or
        ($_.Name -eq "node.exe" -and $_.CommandLine -like "*QuanlyPhongtapGymFitnessClub*frontend*")
    )
} | ForEach-Object {
    Stop-TargetProcessTree -TargetPid $_.ProcessId -Reason "Project process"
}

Start-Sleep -Milliseconds 300

# Kiem tra lai cac cong sau khi dung
$remaining = Get-NetTCPConnection -LocalPort $ports -State Listen -ErrorAction SilentlyContinue
if ($remaining) {
    Write-Host "`n[CANH BAO] Mot so cong van dang hoat dong:" -ForegroundColor Red
    $remaining | Select-Object LocalPort, OwningProcess | Format-Table -AutoSize
    exit 1
}

if ($killedCount -eq 0) {
    Write-Host "Khong co tien trinh Backend/Frontend nao dang chay. Cac cong 5089, 7246, 3000 deu trong." -ForegroundColor Green
}
else {
    Write-Host "`n=== DA DUNG TOAN BO BACKEND & FRONTEND AN TOAN ($killedCount tien trinh) ===" -ForegroundColor Green
}
exit 0

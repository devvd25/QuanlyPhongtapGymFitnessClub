param(
    [string]$Message = ""
)

$ErrorActionPreference = "Stop"
Set-Location -LiteralPath $PSScriptRoot

Write-Host "=== AUTO PUSH GITHUB ===" -ForegroundColor Cyan

# Kiem tra thu muc git
if (-not (Test-Path ".git")) {
    Write-Host "[LOI] Khong tim thay thu muc .git trong $PSScriptRoot" -ForegroundColor Red
    exit 1
}

# Lay ten nhanh hien tai
$branch = (git rev-parse --abbrev-ref HEAD).Trim()
if ($LASTEXITCODE -ne 0 -or [string]::IsNullOrWhiteSpace($branch)) {
    Write-Host "[LOI] Khong xac dinh duoc nhanh Git hien tai." -ForegroundColor Red
    exit 1
}
Write-Host "Nhanh hien tai: $branch" -ForegroundColor Yellow

# Kiem tra thay doi chua commit
$changes = git status --porcelain
if ($changes) {
    Write-Host "`nCac file thay doi:" -ForegroundColor Cyan
    git status --short

    if ([string]::IsNullOrWhiteSpace($Message)) {
        $inputMsg = Read-Host "`nNhap noi dung commit (nhan Enter de dung mac dinh)"
        if ([string]::IsNullOrWhiteSpace($inputMsg)) {
            $timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
            $Message = "chore: auto update ($timestamp)"
        }
        else {
            $Message = $inputMsg.Trim()
        }
    }

    Write-Host "`n[1/3] Dang add toan bo thay doi (git add -A)..." -ForegroundColor Cyan
    git add -A
    if ($LASTEXITCODE -ne 0) {
        Write-Host "[LOI] git add that bai." -ForegroundColor Red
        exit 1
    }

    Write-Host "[2/3] Dang commit voi message: '$Message'..." -ForegroundColor Cyan
    git commit -m "$Message"
    if ($LASTEXITCODE -ne 0) {
        Write-Host "[LOI] git commit that bai." -ForegroundColor Red
        exit 1
    }
}
else {
    Write-Host "Khong co file thay doi moi can commit." -ForegroundColor Gray
    $unpushed = git log "origin/$branch..HEAD" --oneline 2>$null
    if (-not $unpushed) {
        Write-Host "Local va origin/$branch da dong bo. Khong co gi de push." -ForegroundColor Green
        exit 0
    }
    Write-Host "Phat hien commit chua push:" -ForegroundColor Yellow
    Write-Host $unpushed
}

Write-Host "[3/3] Dang day code len GitHub (git push origin $branch)..." -ForegroundColor Cyan
git push origin $branch
if ($LASTEXITCODE -ne 0) {
    Write-Host "[LOI] Push that bai. Kiem tra lai quyen/tai khoan GitHub hoac pull code moi nhat." -ForegroundColor Red
    exit 1
}

Write-Host "`n=== PUSH LEN GITHUB THANH CONG! ===" -ForegroundColor Green

# Learnverse Setup Script (Windows PowerShell)

$ErrorActionPreference = "Stop"
$RootDir = Split-Path -Parent $PSScriptRoot

Write-Host "Setting up Learnverse monorepo..." -ForegroundColor Cyan

if (-not (Test-Path "$RootDir\.env")) {
    Copy-Item "$RootDir\.env.example" "$RootDir\.env"
    Write-Host "Created .env from .env.example" -ForegroundColor Green
} else {
    Write-Host ".env already exists" -ForegroundColor Yellow
}

Write-Host "Installing Python dependencies..." -ForegroundColor Cyan
Set-Location "$RootDir\apps\ai"
python -m pip install -q -r requirements.txt
Set-Location $RootDir

Write-Host "Installing dependencies with pnpm..." -ForegroundColor Cyan
Set-Location $RootDir
npx pnpm@9.15.4 install

Write-Host "Building shared packages..." -ForegroundColor Cyan
npx pnpm@9.15.4 --filter @learnverse/types build
npx pnpm@9.15.4 --filter @learnverse/utils build
npx pnpm@9.15.4 --filter @learnverse/ui build

Write-Host "Generating Prisma client..." -ForegroundColor Cyan
npx pnpm@9.15.4 db:generate

Write-Host ""
Write-Host "Setup complete!" -ForegroundColor Green
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "  1. pnpm docker:up     # Start PostgreSQL + Redis"
Write-Host "  2. pnpm dev           # Start all services"
Write-Host "  3. pnpm dev:web       # Frontend only (http://localhost:5173)"
Write-Host "  4. pnpm dev:api       # API only (http://localhost:3001)"

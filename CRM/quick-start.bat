@echo off
REM CRM Project Quick Start Script for Windows

setlocal enabledelayedexpansion

echo.
echo ==========================================
echo    CRM PROJECT - QUICK START SCRIPT
echo ==========================================
echo.

REM Check if pnpm is installed
where pnpm >nul 2>nul
if %errorlevel% neq 0 (
    echo ERROR: pnpm is not installed or not in PATH
    echo Please install pnpm: npm install -g pnpm
    exit /b 1
)

REM Check if Node.js is installed
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed or not in PATH
    echo Please install Node.js from https://nodejs.org/
    exit /b 1
)

echo ✓ Node.js and pnpm found
echo.

REM Check if PostgreSQL is running
echo Checking PostgreSQL connection...
psql -U postgres -c "SELECT 1" >nul 2>nul
if %errorlevel% neq 0 (
    echo WARNING: Could not connect to PostgreSQL
    echo Please ensure PostgreSQL is running on localhost:5432
    echo.
    pause
)

REM Set environment variables
set PORT=3000
set BASE_PATH=/
set NODE_ENV=development

REM Get database password
echo.
echo PostgreSQL Setup:
echo ==================
echo.

REM Check if .env.local exists
if not exist ".env.local" (
    echo Creating .env.local file...
    set /p DB_PASS="Enter your PostgreSQL password (default postgres user): "
    if "!DB_PASS!"=="" set DB_PASS=postgres
    
    (
        echo # Backend Configuration
        echo PORT=3000
        echo.
        echo # Database Configuration
        echo DATABASE_URL=postgresql://postgres:!DB_PASS!@localhost:5432/crm_db
        echo.
        echo # Frontend Configuration
        echo BASE_PATH=/
    ) > .env.local
    echo ✓ Created .env.local
) else (
    echo ✓ .env.local already exists
)

echo.
echo Checking project structure...
echo ==============================

REM Check if node_modules exists
if not exist "node_modules" (
    echo Installing dependencies...
    call pnpm install
    if !errorlevel! neq 0 (
        echo ERROR: Failed to install dependencies
        exit /b 1
    )
    echo ✓ Dependencies installed
) else (
    echo ✓ Dependencies already installed
)

REM Check if dist folders exist
if not exist "artifacts\api-server\dist" (
    echo Building backend...
    call pnpm --filter @workspace/api-server run build
    if !errorlevel! neq 0 (
        echo ERROR: Failed to build backend
        exit /b 1
    )
    echo ✓ Backend built
) else (
    echo ✓ Backend already built
)

if not exist "artifacts\crm\dist\public" (
    echo Building frontend...
    cd artifacts\crm
    powershell -Command "$env:PORT=3000; $env:BASE_PATH='/'; pnpm run build"
    if !errorlevel! neq 0 (
        echo ERROR: Failed to build frontend
        cd ..\..
        exit /b 1
    )
    cd ..\..
    echo ✓ Frontend built
) else (
    echo ✓ Frontend already built
)

echo.
echo ==========================================
echo    Setup Complete!
echo ==========================================
echo.
echo To run the project:
echo.
echo 1. Database Setup (First Time Only):
echo    cd lib\db
echo    set DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/crm_db
echo    pnpm run push
echo    cd ..\..
echo.
echo 2. Terminal 1 - Backend:
echo    set PORT=3000
echo    set DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/crm_db
echo    pnpm --filter @workspace/api-server run dev
echo.
echo 3. Terminal 2 - Frontend:
echo    set PORT=3000
echo    set BASE_PATH=/
echo    pnpm --filter @workspace/crm run dev
echo.
echo Then open: http://localhost:5173
echo.
echo ==========================================
echo.

pause
